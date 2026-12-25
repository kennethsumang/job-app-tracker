#!/usr/bin/env node
/**
 * Initializes local development environment files from `.env.example` templates.
 *
 *   pnpm env:init
 *
 * What it does:
 *   1. Checks each target env file and duplicates it from `.env.example` if missing
 *      (including `apps/api/.env.test` and `apps/mobile/.env.dev`).
 *   2. Automatically generates random values for secrets (`BETTER_AUTH_SECRET`)
 *      and database passwords (`DATABASE_PASSWORD`), keeping `DATABASE_URL` in sync.
 *   3. Configures `MAIL_*` variables in `apps/api/.env` and `apps/api/.env.test`
 *      using the Mailpit settings from the root `.env`.
 *   4. Prompts for `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (with Google Cloud
 *      Console setup instructions) when not already populated, and syncs the client ID
 *      to `apps/mobile/.env.dev`.
 *   5. Never overrides fields that already have a real value, and reports the status
 *      of every managed field.
 *
 * Note: The resulting configuration is intended for local DEVELOPMENT only.
 */
import { randomBytes, randomInt } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { styleText } from 'node:util';
import { input, password } from '@inquirer/prompts';

const DEFAULT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const c = {
  bold: (s) => styleText('bold', s),
  dim: (s) => styleText('dim', s),
  cyan: (s) => styleText('cyan', s),
  green: (s) => styleText('green', s),
  yellow: (s) => styleText('yellow', s),
  red: (s) => styleText('red', s),
};

const ALPHANUMERIC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const PLACEHOLDER_DB_PASSWORDS = new Set(['', '<password>', 'password', 'changeme']);
const PLACEHOLDER_MAIL_HOSTS = new Set(['', 'smtp.example.com']);
const PLACEHOLDER_MAIL_USERS = new Set(['your-email@example.com']);
const PLACEHOLDER_MAIL_PASSWORDS = new Set(['your-email-password']);

const ENV_TARGETS = [
  { key: 'root', example: '.env.example', target: '.env' },
  { key: 'api', example: 'apps/api/.env.example', target: 'apps/api/.env' },
  { key: 'apiTest', example: 'apps/api/.env.example', target: 'apps/api/.env.test' },
  { key: 'web', example: 'apps/web/.env.example', target: 'apps/web/.env' },
  { key: 'mobile', example: 'apps/mobile/.env.example', target: 'apps/mobile/.env.dev' },
];

// ---------------------------------------------------------------------------
// Secret generators
// ---------------------------------------------------------------------------

/** URL- and Docker-Compose-safe random alphanumeric password (no $, @, :, /). */
function generateDatabasePassword(length = 32) {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ALPHANUMERIC[randomInt(ALPHANUMERIC.length)];
  }
  return out;
}

/** High-entropy base64 secret (>= 32 chars, matching `openssl rand -base64 32`). */
function generateAuthSecret() {
  return randomBytes(32).toString('base64');
}

// ---------------------------------------------------------------------------
// Minimal .env reader/writer that preserves comments, quotes, and line endings
// ---------------------------------------------------------------------------

function detectEol(content) {
  return content.includes('\r\n') ? '\r\n' : '\n';
}

function unquote(raw) {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseEnv(content) {
  const values = new Map();
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (match) {
      values.set(match[1], unquote(match[2]));
    }
  }
  return values;
}

function formatEnvValue(newValue, existingRaw) {
  const trimmed = existingRaw?.trim() ?? '';
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return `"${newValue}"`;
  }
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return `'${newValue}'`;
  }
  return newValue;
}

function updateEnvContent(content, updates) {
  if (updates.size === 0) return content;

  const eol = detectEol(content);
  const lines = content.split(/\r?\n/);
  const applied = new Set();

  const nextLines = lines.map((line) => {
    const match = line.match(/^(\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*=\s*)(.*)$/);
    if (!match) return line;
    const [, indent, key, eq, rawVal] = match;
    if (!updates.has(key)) return line;
    applied.add(key);
    return `${indent}${key}${eq}${formatEnvValue(updates.get(key), rawVal)}`;
  });

  for (const [key, value] of updates) {
    if (!applied.has(key)) {
      nextLines.push(`${key}="${value}"`);
    }
  }

  return nextLines.join(eol);
}

function loadEnvFile(filePath) {
  const content = readFileSync(filePath, 'utf8');
  return { content, values: parseEnv(content) };
}

function saveEnvUpdates(filePath, content, updates) {
  if (updates.size === 0) return false;
  writeFileSync(filePath, updateEnvContent(content, updates), 'utf8');
  return true;
}

// ---------------------------------------------------------------------------
// Reporting helpers
// ---------------------------------------------------------------------------

function maskValue(value) {
  if (!value) return '(empty)';
  if (value.length <= 8) return '********';
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}

function formatStatusBadge(status) {
  switch (status) {
    case 'existing':
      return c.dim('already populated (before this run)');
    case 'generated':
      return c.green('populated (randomly generated by this script)');
    case 'synced':
      return c.cyan('populated (synced by this script)');
    case 'prompted':
      return c.green('populated (from your input)');
    case 'mailpit':
      return c.cyan('populated (from Mailpit config)');
    case 'skipped':
      return c.yellow('left empty (skipped)');
    case 'mismatch':
      return c.red('mismatch (does not match apps/api/.env GOOGLE_CLIENT_ID)');
    default:
      return c.dim(status);
  }
}

function printFileReport(relPath, entries) {
  console.log(`\n${c.bold(relPath)}`);
  if (entries.length === 0) {
    console.log(`  ${c.dim('No managed fields to update (defaults ready for development).')}`);
    return;
  }
  for (const entry of entries) {
    const preview = entry.detail ? ` ${c.dim(`[${entry.detail}]`)}` : '';
    console.log(`  ${c.bold(entry.key.padEnd(24))} ${formatStatusBadge(entry.status)}${preview}`);
  }
}

// ---------------------------------------------------------------------------
// Step 1: Ensure all target env files exist
// ---------------------------------------------------------------------------

function ensureEnvFiles(rootDir) {
  console.log(c.bold('Step 1: Checking environment files'));
  const results = new Map();

  for (const spec of ENV_TARGETS) {
    const examplePath = join(rootDir, spec.example);
    const targetPath = join(rootDir, spec.target);

    if (!existsSync(examplePath)) {
      console.log(`  ${c.yellow('!')} Missing template ${spec.example} — skipping ${spec.target}`);
      continue;
    }

    if (existsSync(targetPath)) {
      console.log(`  ${c.dim('•')} ${spec.target} ${c.dim('(already exists)')}`);
      results.set(spec.key, { ...spec, path: targetPath, created: false });
    } else {
      copyFileSync(examplePath, targetPath);
      console.log(`  ${c.green('+')} ${spec.target} ${c.green(`(created from ${spec.example})`)}`);
      results.set(spec.key, { ...spec, path: targetPath, created: true });
    }
  }

  return results;
}

// ---------------------------------------------------------------------------
// Step 2: Initialize root .env
// ---------------------------------------------------------------------------

function initRootEnv(fileInfo) {
  const { content, values } = loadEnvFile(fileInfo.path);
  const updates = new Map();
  const report = [];

  const existingPassword = values.get('DATABASE_PASSWORD') ?? '';
  let dbPassword = existingPassword;
  let dbPasswordSource = 'existing';

  if (PLACEHOLDER_DB_PASSWORDS.has(existingPassword)) {
    dbPassword = generateDatabasePassword();
    dbPasswordSource = 'generated';
    updates.set('DATABASE_PASSWORD', dbPassword);
    report.push({ key: 'DATABASE_PASSWORD', status: 'generated', detail: maskValue(dbPassword) });
  } else {
    report.push({
      key: 'DATABASE_PASSWORD',
      status: 'existing',
      detail: maskValue(existingPassword),
    });
  }

  saveEnvUpdates(fileInfo.path, content, updates);

  return {
    report,
    dbUser: values.get('DATABASE_USER') || 'job_app_tracker',
    dbPassword,
    dbPasswordSource,
    dbPort: values.get('DATABASE_PORT') || '5432',
    dbName: values.get('DATABASE_NAME') || 'job_app_tracker',
    mailpitSmtpPort: values.get('MAILPIT_SMTP_PORT') || '1025',
    mailpitUiPort: values.get('MAILPIT_UI_PORT') || '8025',
  };
}

// ---------------------------------------------------------------------------
// Step 3: Resolve Google OAuth credentials (prompt only if needed)
// ---------------------------------------------------------------------------

function printGoogleOAuthInstructions(redirectUri) {
  console.log(`\n${c.bold(c.cyan('Google OAuth 2.0 Setup Instructions'))}`);
  console.log(c.dim('Required for signing in with Google in local development:'));
  console.log('  1. Open Google Cloud Console: https://console.cloud.google.com/apis/credentials');
  console.log('  2. Select or create a project, then configure the OAuth consent screen');
  console.log('     (External, add your Google account under Test users if in Testing mode).');
  console.log('  3. Click "+ Create Credentials" -> "OAuth client ID".');
  console.log('  4. Choose Application type: "Web application".');
  console.log('  5. Under "Authorized JavaScript origins", add:');
  console.log(`       ${c.cyan('http://localhost:3000')}`);
  console.log(`       ${c.cyan('http://localhost:5173')}`);
  console.log('  6. Under "Authorized redirect URIs", add:');
  console.log(`       ${c.cyan(redirectUri)}`);
  console.log('  7. Click "Create" and copy the Client ID and Client Secret below.');
  console.log(c.dim('  (Press Enter to leave blank if you want to fill them in later.)\n'));
}

function readEnvValuesIfPresent(files, key) {
  return files.has(key) ? loadEnvFile(files.get(key).path).values : new Map();
}

async function promptGoogleField({ currentValue, envKey, label, isSecret }) {
  if (currentValue) {
    console.log(
      `  ${c.dim('•')} ${envKey} is already populated ${c.dim(`[${maskValue(currentValue)}]`)}`,
    );
    return { value: currentValue, source: 'existing' };
  }

  const raw = isSecret
    ? await password({ message: `${label} (${envKey}):`, mask: '*' })
    : await input({ message: `${label} (${envKey}):` });
  const entered = raw.trim();

  return entered ? { value: entered, source: 'prompted' } : { value: '', source: 'skipped' };
}

async function resolveGoogleCredentials(files) {
  const apiEnv = readEnvValuesIfPresent(files, 'api');
  const apiTestEnv = readEnvValuesIfPresent(files, 'apiTest');
  const mobileEnv = readEnvValuesIfPresent(files, 'mobile');

  const existingClientId =
    apiEnv.get('GOOGLE_CLIENT_ID') ||
    apiTestEnv.get('GOOGLE_CLIENT_ID') ||
    mobileEnv.get('GOOGLE_SERVER_CLIENT_ID') ||
    '';
  const existingClientSecret =
    apiEnv.get('GOOGLE_CLIENT_SECRET') || apiTestEnv.get('GOOGLE_CLIENT_SECRET') || '';

  if (existingClientId && existingClientSecret) {
    return {
      clientId: existingClientId,
      clientIdSource: 'existing',
      clientSecret: existingClientSecret,
      clientSecretSource: 'existing',
    };
  }

  const baseUrl = (apiEnv.get('BETTER_AUTH_URL') || 'http://localhost:3000').replace(/\/$/, '');
  printGoogleOAuthInstructions(`${baseUrl}/api/auth/callback/google`);

  const idResult = await promptGoogleField({
    currentValue: existingClientId,
    envKey: 'GOOGLE_CLIENT_ID',
    label: 'Google Client ID',
    isSecret: false,
  });
  const secretResult = await promptGoogleField({
    currentValue: existingClientSecret,
    envKey: 'GOOGLE_CLIENT_SECRET',
    label: 'Google Client Secret',
    isSecret: true,
  });

  return {
    clientId: idResult.value,
    clientIdSource: idResult.source,
    clientSecret: secretResult.value,
    clientSecretSource: secretResult.source,
  };
}

// ---------------------------------------------------------------------------
// Step 4: Initialize apps/api/.env and apps/api/.env.test
// ---------------------------------------------------------------------------

function buildDatabaseUrl({ user, password: dbPassword, host, port, dbName }) {
  return `postgres://${user}:${dbPassword}@${host}:${port}/${dbName}`;
}

function isPlaceholderDatabaseUrl(url) {
  return !url || url.includes('<password>');
}

function applyApiDatabaseFields({ values, updates, report, rootConfig, isTest }) {
  const targetDbName = isTest ? `${rootConfig.dbName}_test` : rootConfig.dbName;
  const existingUrl = values.get('DATABASE_URL') ?? '';

  if (!isPlaceholderDatabaseUrl(existingUrl)) {
    report.push({ key: 'DATABASE_URL', status: 'existing', detail: `.../${targetDbName}` });
    return;
  }

  const dbUrl = buildDatabaseUrl({
    user: rootConfig.dbUser,
    password: rootConfig.dbPassword,
    host: 'localhost',
    port: rootConfig.dbPort,
    dbName: targetDbName,
  });
  updates.set('DATABASE_URL', dbUrl);
  report.push({ key: 'DATABASE_URL', status: 'synced', detail: `.../${targetDbName}` });
}

function applyMailField({ values, updates, report, key, shouldReplace, nextValue, detail }) {
  const existing = values.get(key) ?? '';
  if (shouldReplace(existing)) {
    updates.set(key, nextValue);
    report.push({ key, status: 'mailpit', detail: detail ?? nextValue });
    return;
  }
  const existingDetail = existing ? detailForExistingMail(key, existing) : '(empty / Mailpit)';
  report.push({ key, status: 'existing', detail: existingDetail });
}

function detailForExistingMail(key, existing) {
  return key === 'MAIL_USER' || key === 'MAIL_PASSWORD' ? maskValue(existing) : existing;
}

function applyApiMailFields({ values, updates, report, mailpitSmtpPort }) {
  const hostIsPlaceholder = PLACEHOLDER_MAIL_HOSTS.has(values.get('MAIL_HOST') ?? '');

  applyMailField({
    values,
    updates,
    report,
    key: 'MAIL_HOST',
    shouldReplace: (v) => PLACEHOLDER_MAIL_HOSTS.has(v),
    nextValue: 'localhost',
  });
  applyMailField({
    values,
    updates,
    report,
    key: 'MAIL_PORT',
    shouldReplace: (v) => !v || (hostIsPlaceholder && v === '587'),
    nextValue: mailpitSmtpPort,
  });
  applyMailField({
    values,
    updates,
    report,
    key: 'MAIL_USER',
    shouldReplace: (v) => PLACEHOLDER_MAIL_USERS.has(v),
    nextValue: '',
    detail: 'cleared for Mailpit',
  });
  applyMailField({
    values,
    updates,
    report,
    key: 'MAIL_PASSWORD',
    shouldReplace: (v) => PLACEHOLDER_MAIL_PASSWORDS.has(v),
    nextValue: '',
    detail: 'cleared for Mailpit',
  });
  applyMailField({
    values,
    updates,
    report,
    key: 'MAIL_SECURE',
    shouldReplace: (v) => !v,
    nextValue: 'false',
  });
  applyMailField({
    values,
    updates,
    report,
    key: 'MAIL_FROM',
    shouldReplace: (v) => !v,
    nextValue: 'noreply@example.com',
  });
}

function applySecretAndGoogleFields({ values, updates, report, google }) {
  const existingSecret = values.get('BETTER_AUTH_SECRET') ?? '';
  if (!existingSecret) {
    const secret = generateAuthSecret();
    updates.set('BETTER_AUTH_SECRET', secret);
    report.push({ key: 'BETTER_AUTH_SECRET', status: 'generated', detail: maskValue(secret) });
  } else {
    report.push({
      key: 'BETTER_AUTH_SECRET',
      status: 'existing',
      detail: maskValue(existingSecret),
    });
  }

  const existingClientId = values.get('GOOGLE_CLIENT_ID') ?? '';
  if (existingClientId) {
    report.push({
      key: 'GOOGLE_CLIENT_ID',
      status: 'existing',
      detail: maskValue(existingClientId),
    });
  } else if (google.clientId) {
    updates.set('GOOGLE_CLIENT_ID', google.clientId);
    const status = google.clientIdSource === 'prompted' ? 'prompted' : 'synced';
    report.push({ key: 'GOOGLE_CLIENT_ID', status, detail: maskValue(google.clientId) });
  } else {
    report.push({ key: 'GOOGLE_CLIENT_ID', status: 'skipped' });
  }

  const existingClientSecret = values.get('GOOGLE_CLIENT_SECRET') ?? '';
  if (existingClientSecret) {
    report.push({
      key: 'GOOGLE_CLIENT_SECRET',
      status: 'existing',
      detail: maskValue(existingClientSecret),
    });
  } else if (google.clientSecret) {
    updates.set('GOOGLE_CLIENT_SECRET', google.clientSecret);
    const status = google.clientSecretSource === 'prompted' ? 'prompted' : 'synced';
    report.push({ key: 'GOOGLE_CLIENT_SECRET', status, detail: maskValue(google.clientSecret) });
  } else {
    report.push({ key: 'GOOGLE_CLIENT_SECRET', status: 'skipped' });
  }
}

function initApiEnv(fileInfo, { rootConfig, google, isTest }) {
  const { content, values } = loadEnvFile(fileInfo.path);
  const updates = new Map();
  const report = [];

  applyApiDatabaseFields({
    values,
    updates,
    report,
    rootConfig,
    isTest,
  });
  applySecretAndGoogleFields({ values, updates, report, google });
  applyApiMailFields({
    values,
    updates,
    report,
    mailpitSmtpPort: rootConfig.mailpitSmtpPort,
  });

  saveEnvUpdates(fileInfo.path, content, updates);
  return {
    report,
    googleClientId: updates.get('GOOGLE_CLIENT_ID') ?? values.get('GOOGLE_CLIENT_ID') ?? '',
  };
}

// ---------------------------------------------------------------------------
// Step 5: Initialize apps/mobile/.env.dev
// ---------------------------------------------------------------------------

function initMobileEnv(fileInfo, { google, apiGoogleClientId }) {
  const { content, values } = loadEnvFile(fileInfo.path);
  const updates = new Map();
  const report = [];
  let hasGoogleClientIdMismatch = false;

  const expectedClientId = apiGoogleClientId || google.clientId;
  const existingClientId = values.get('GOOGLE_SERVER_CLIENT_ID') ?? '';

  if (existingClientId) {
    if (expectedClientId && existingClientId !== expectedClientId) {
      hasGoogleClientIdMismatch = true;
      report.push({
        key: 'GOOGLE_SERVER_CLIENT_ID',
        status: 'mismatch',
        detail: `mobile=${maskValue(existingClientId)}, api=${maskValue(expectedClientId)}`,
      });
    } else {
      const detail = expectedClientId
        ? `${maskValue(existingClientId)}, matches apps/api/.env`
        : maskValue(existingClientId);
      report.push({
        key: 'GOOGLE_SERVER_CLIENT_ID',
        status: 'existing',
        detail,
      });
    }
  } else if (expectedClientId) {
    updates.set('GOOGLE_SERVER_CLIENT_ID', expectedClientId);
    const status = google.clientIdSource === 'prompted' ? 'prompted' : 'synced';
    report.push({
      key: 'GOOGLE_SERVER_CLIENT_ID',
      status,
      detail: `${maskValue(expectedClientId)}, synced with apps/api/.env`,
    });
  } else {
    report.push({ key: 'GOOGLE_SERVER_CLIENT_ID', status: 'skipped' });
  }

  saveEnvUpdates(fileInfo.path, content, updates);
  return { report, hasGoogleClientIdMismatch };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function parseRootArg(argv) {
  const idx = argv.indexOf('--root');
  if (idx !== -1 && argv[idx + 1]) {
    return resolve(argv[idx + 1]);
  }
  return DEFAULT_ROOT;
}

async function main() {
  const rootDir = parseRootArg(process.argv.slice(2));

  console.log(c.bold(c.cyan('\nJob App Tracker — Development Environment Initializer\n')));

  const files = ensureEnvFiles(rootDir);
  const rootInfo = files.get('root');
  if (!rootInfo) {
    throw new Error('Root .env.example was not found; cannot initialize environment.');
  }

  const rootConfig = initRootEnv(rootInfo);
  const google = await resolveGoogleCredentials(files);

  const reports = [{ relPath: relative(rootDir, rootInfo.path), entries: rootConfig.report }];

  let apiGoogleClientId = '';
  if (files.has('api')) {
    const apiInfo = files.get('api');
    const apiResult = initApiEnv(apiInfo, { rootConfig, google, isTest: false });
    apiGoogleClientId = apiResult.googleClientId;
    reports.push({
      relPath: relative(rootDir, apiInfo.path),
      entries: apiResult.report,
    });
  }

  if (files.has('apiTest')) {
    const apiTestInfo = files.get('apiTest');
    const apiTestResult = initApiEnv(apiTestInfo, { rootConfig, google, isTest: true });
    reports.push({
      relPath: relative(rootDir, apiTestInfo.path),
      entries: apiTestResult.report,
    });
  }

  if (files.has('web')) {
    reports.push({ relPath: relative(rootDir, files.get('web').path), entries: [] });
  }

  let hasGoogleClientIdMismatch = false;
  if (files.has('mobile')) {
    const mobileInfo = files.get('mobile');
    const mobileResult = initMobileEnv(mobileInfo, { google, apiGoogleClientId });
    hasGoogleClientIdMismatch = mobileResult.hasGoogleClientIdMismatch;
    reports.push({
      relPath: relative(rootDir, mobileInfo.path),
      entries: mobileResult.report,
    });
  }

  console.log(`\n${c.bold('Summary')}`);
  for (const r of reports) {
    printFileReport(r.relPath, r.entries);
  }

  if (hasGoogleClientIdMismatch) {
    console.log(
      `\n${c.red('Error:')} GOOGLE_SERVER_CLIENT_ID in apps/mobile/.env.dev does not match ` +
        'GOOGLE_CLIENT_ID in apps/api/.env.',
    );
    console.log(
      c.dim(
        '  The existing value was not overwritten. Update apps/mobile/.env.dev (or apps/api/.env) ' +
          'so both use the same Google OAuth Web Client ID.',
      ),
    );
    process.exitCode = 1;
    return;
  }

  if (!google.clientId || !google.clientSecret) {
    console.log(
      `\n${c.yellow('Warning:')} GOOGLE_CLIENT_ID and/or GOOGLE_CLIENT_SECRET are still empty. ` +
        'Fill them in (or re-run this script) before starting the API.',
    );
  }

  console.log(
    `\n${c.bold(c.green('✓ Environment variables are properly initialized for DEVELOPMENT.'))}`,
  );
  console.log(
    c.dim(
      '  Do not reuse these development credentials or Mailpit settings in production environments.',
    ),
  );
  console.log(
    c.dim(
      `  Mailpit SMTP is configured on localhost:${rootConfig.mailpitSmtpPort} ` +
        `(Web UI: http://localhost:${rootConfig.mailpitUiPort}).`,
    ),
  );
  console.log(c.dim('  Next: run `docker compose up -d` to start PostgreSQL and Mailpit.\n'));
}

try {
  await main();
} catch (err) {
  if (err?.name === 'ExitPromptError') {
    console.log(c.dim('\nCancelled.'));
    process.exit(0);
  }
  console.error(c.red(`\nError: ${err?.message ?? err}`));
  process.exit(1);
}
