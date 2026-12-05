#!/usr/bin/env node
/**
 * Interactive dependency manager for this pnpm + Turborepo workspace.
 *
 *   pnpm deps            open the interactive menu (arrow keys to move, enter to pick)
 *   pnpm deps check      run the health check only (exits 1 if it finds issues; CI-friendly)
 *
 * Encodes the Turborepo dependency guidelines
 * (node_modules/turbo/docs/crafting-your-repository/managing-dependencies.mdx):
 *   - install a dependency in the package that uses it, not in the root
 *   - keep the root limited to repo tooling (turbo, prettier, husky, ...)
 *   - reference internal packages with the `workspace:` protocol
 *   - keep shared dependencies on one version, via the pnpm catalog
 *
 * Prompts use @inquirer/prompts (a root devDependency: it is repo tooling).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { emitKeypressEvents } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { styleText } from 'node:util';
import {
  checkbox,
  input,
  confirm as inquirerConfirm,
  select as inquirerSelect,
} from '@inquirer/prompts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WORKSPACE_FILE = join(ROOT, 'pnpm-workspace.yaml');

// Packages that legitimately live in the workspace root: tools that manage the repo itself.
const ROOT_TOOLING = new Set([
  'turbo',
  'prettier',
  '@biomejs/biome',
  '@repo/biome-config',
  'typescript',
  'husky',
  'lint-staged',
  'lefthook',
  'syncpack',
  'sherif',
  '@manypkg/cli',
  '@changesets/cli',
  '@commitlint/cli',
  '@commitlint/config-conventional',
  '@inquirer/prompts',
]);

// Dependency fields whose versions should agree across the workspace.
// peerDependencies are left out on purpose: they are meant to be wide ranges.
const VERSIONED_FIELDS = ['dependencies', 'devDependencies', 'optionalDependencies'];
const ALL_FIELDS = [...VERSIONED_FIELDS, 'peerDependencies'];
const NON_VERSION_PROTOCOLS = /^(workspace:|catalog:|link:|file:|npm:|git|github:|https?:)/;

const c = {
  bold: (s) => styleText('bold', s),
  dim: (s) => styleText('dim', s),
  cyan: (s) => styleText('cyan', s),
  green: (s) => styleText('green', s),
  yellow: (s) => styleText('yellow', s),
  red: (s) => styleText('red', s),
};

// ---------------------------------------------------------------------------
// Prompts (Inquirer)
//
// Thin wrappers so the flows read simply. Every prompt except the main menu can
// be dismissed with esc, which resolves to null ("go back"). Ctrl+C throws
// ExitPromptError, which is caught at the top level to exit quietly.
// ---------------------------------------------------------------------------

const keysHelpTip = (keys) =>
  [...keys, ['esc', 'back']]
    .map(([key, action]) => `${c.bold(key)} ${c.dim(action)}`)
    .join(c.dim(' • '));

async function withEscape(prompt, config) {
  const controller = new AbortController();
  const onKey = (_str, key) => {
    if (key?.name === 'escape') controller.abort();
  };
  emitKeypressEvents(process.stdin);
  process.stdin.on('keypress', onKey);
  try {
    return await prompt(config, { signal: controller.signal });
  } catch (err) {
    if (err.name === 'AbortPromptError') return null;
    throw err;
  } finally {
    process.stdin.off('keypress', onKey);
  }
}

/** Turns { label, value, hint?, warn? } into an Inquirer choice with the hint shown inline. */
const toChoice = (o, checked = false) => {
  const label = o.warn ? c.yellow(o.label) : o.label;
  return {
    name: o.hint ? `${label}  ${c.dim(o.hint)}` : label,
    short: o.label,
    value: o.value,
    checked,
  };
};

/** Arrow-key single choice. Resolves to the value, or null on esc (unless allowBack is false). */
function select(message, options, { allowBack = true } = {}) {
  const config = { message, choices: options.map((o) => toChoice(o)), pageSize: 12, loop: false };
  if (!allowBack) return inquirerSelect(config);
  return withEscape(inquirerSelect, { ...config, theme: { style: { keysHelpTip } } });
}

/** Arrow-key multi choice (space to toggle). Resolves to an array of values, or null on esc. */
function multiSelect(message, options, { checked = [] } = {}) {
  return withEscape(checkbox, {
    message,
    choices: options.map((o) => toChoice(o, checked.includes(o.value))),
    required: true,
    pageSize: 12,
    loop: false,
    theme: { style: { keysHelpTip } },
  });
}

/** Yes/no question; esc counts as "no". */
async function confirm(message, defaultYes = false) {
  return (await withEscape(inquirerConfirm, { message, default: defaultYes })) ?? false;
}

/** Free-text question. Resolves to the trimmed answer (or the default), or "" on esc. */
async function ask(message, fallback) {
  return ((await withEscape(input, { message, default: fallback })) ?? '').trim();
}

// ---------------------------------------------------------------------------
// Workspace model
// ---------------------------------------------------------------------------

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

function writeJsonPreservingIndent(file, data) {
  const original = readFileSync(file, 'utf8');
  const indent = original.match(/^[ \t]+(?=")/m)?.[0] ?? '  ';
  writeFileSync(file, `${JSON.stringify(data, null, indent)}\n`);
}

function loadWorkspace() {
  const result = spawnSync('pnpm', ['ls', '-r', '--depth', '-1', '--json'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    throw new Error(`"pnpm ls" failed:\n${result.stderr || result.stdout}`);
  }
  const packages = JSON.parse(result.stdout).map((p) => {
    const manifestPath = join(p.path, 'package.json');
    return {
      name: p.name,
      dir: relative(ROOT, p.path) || '.',
      isRoot: p.path === ROOT,
      manifestPath,
      manifest: readJson(manifestPath),
    };
  });
  return {
    packages,
    root: packages.find((p) => p.isRoot),
    members: packages.filter((p) => !p.isRoot),
    names: new Set(packages.filter((p) => !p.isRoot).map((p) => p.name)),
    catalog: readCatalog(),
  };
}

/** Splits "react@^19", "@scope/pkg@1.2.3" or "@scope/pkg" into { name, version }. */
function parseSpec(spec) {
  const at = spec.lastIndexOf('@');
  if (at > 0) return { name: spec.slice(0, at), version: spec.slice(at + 1) };
  return { name: spec, version: '' };
}

/** Every place a dependency name is declared: [{ pkg, field, spec }]. */
function usagesOf(ws, depName, fields = ALL_FIELDS) {
  const usages = [];
  for (const pkg of ws.packages) {
    for (const field of fields) {
      const spec = pkg.manifest[field]?.[depName];
      if (spec !== undefined) usages.push({ pkg, field, spec });
    }
  }
  return usages;
}

// ---------------------------------------------------------------------------
// pnpm catalog (the `catalog:` block in pnpm-workspace.yaml)
// Only the default catalog is handled; named `catalogs:` are left untouched.
// ---------------------------------------------------------------------------

const unquote = (s) => s.replace(/^(['"])(.*)\1$/, '$2');

function readCatalog() {
  const catalog = new Map();
  if (!existsSync(WORKSPACE_FILE)) return catalog;
  let inBlock = false;
  for (const line of readFileSync(WORKSPACE_FILE, 'utf8').split('\n')) {
    if (/^catalog:\s*(#.*)?$/.test(line)) {
      inBlock = true;
      continue;
    }
    if (!inBlock || !line.trim() || line.trim().startsWith('#')) continue;
    if (/^\S/.test(line)) break; // next top-level key
    const m = line.match(/^\s+(['"]?[^'":\s]+['"]?)\s*:\s*(.+?)\s*(#.*)?$/);
    if (m) catalog.set(unquote(m[1]), unquote(m[2]));
  }
  return catalog;
}

function writeCatalogEntries(entries /* Map<name, version> */) {
  const text = existsSync(WORKSPACE_FILE) ? readFileSync(WORKSPACE_FILE, 'utf8') : '';
  if (/^catalog:[ \t]*[^\s#]/m.test(text)) {
    throw new Error('pnpm-workspace.yaml uses an inline `catalog:` value; edit it by hand.');
  }
  const lines = text.split('\n');
  let start = lines.findIndex((l) => /^catalog:\s*(#.*)?$/.test(l));
  if (start === -1) {
    while (lines.length && lines.at(-1) === '') lines.pop();
    lines.push('', 'catalog:');
    start = lines.length - 1;
  }
  // Find the block's extent and indentation, dropping entries we are about to rewrite.
  let end = start + 1;
  let indent = '  ';
  while (end < lines.length && (lines[end] === '' || /^\s/.test(lines[end]))) {
    const m = lines[end].match(/^(\s+)(['"]?[^'":\s]+['"]?)\s*:/);
    if (m) {
      indent = m[1];
      if (entries.has(unquote(m[2]))) {
        lines.splice(end, 1);
        continue;
      }
    }
    end++;
  }
  // Match pnpm's own style: quote only where YAML needs it (scoped names, `*`, `>=`, ...).
  const yaml = (s) => (/^[\w^~.-][\w^~.\-/ ]*$/.test(s) && !/ $/.test(s) ? s : `'${s}'`);
  const rendered = [...entries].map(
    ([name, version]) => `${indent}${yaml(name)}: ${yaml(version)}`,
  );
  lines.splice(start + 1, 0, ...rendered);
  writeFileSync(WORKSPACE_FILE, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

// ---------------------------------------------------------------------------
// Running pnpm
// ---------------------------------------------------------------------------

function quoteArg(arg) {
  return /^[\w@/.:=^~+-]+$/.test(arg) ? arg : `'${arg}'`;
}

function formatCommand(args) {
  return `pnpm ${args.map(quoteArg).join(' ')}`;
}

/** Runs pnpm in the foreground (stdin/stdout inherited, so pnpm's own prompts work). */
function pnpm(args) {
  console.log(c.dim(`\n$ ${formatCommand(args)}`));
  const result = spawnSync('pnpm', args, { cwd: ROOT, stdio: 'inherit' });
  if (result.error) {
    console.log(c.red(`Could not run pnpm: ${result.error.message}`));
    return false;
  }
  if (result.status !== 0) {
    console.log(c.red(`\npnpm exited with code ${result.status}.`));
    return false;
  }
  return true;
}

/** Shows the commands, asks once, then runs them in order and stops at the first failure. */
async function confirmAndRun(commands) {
  console.log(`\n${c.bold('About to run:')}`);
  for (const args of commands) console.log(`  ${c.cyan(formatCommand(args))}`);
  if (!(await confirm('Run it?', true))) {
    console.log(c.dim('Cancelled.'));
    return false;
  }
  for (const args of commands) if (!pnpm(args)) return false;
  return true;
}

function filterArgs(pkgs) {
  return pkgs.flatMap((p) => ['--filter', p.name]);
}

/** Multi-select over workspace packages. Resolves to package objects, or null to go back. */
function pickPackages(ws, title, { includeRoot = false, preselected = [] } = {}) {
  const pkgs = includeRoot ? [ws.root, ...ws.members] : ws.members;
  const options = pkgs.map((p) =>
    p.isRoot
      ? {
          label: 'workspace root',
          hint: 'repo tooling only: turbo, prettier, husky, ...',
          value: p,
          warn: true,
        }
      : { label: p.name, hint: p.dir, value: p },
  );
  return multiSelect(title, options, { checked: preselected });
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

async function installFlow(ws) {
  const mode = await select('How should dependencies be installed?', [
    {
      label: 'Standard install',
      value: 'standard',
      hint: 'updates the lockfile if package.json changed',
    },
    {
      label: 'Frozen lockfile',
      value: 'frozen',
      hint: "exactly what's in pnpm-lock.yaml; what CI does",
    },
    { label: 'Prefer offline', value: 'offline', hint: 'use the local store when possible' },
    { label: 'Clean reinstall', value: 'clean', hint: 'delete every node_modules, then install' },
  ]);
  if (!mode) return;

  if (mode === 'clean') {
    const dirs = ws.packages.map((p) => join(ROOT, p.dir, 'node_modules')).filter(existsSync);
    console.log(`This deletes ${dirs.length} node_modules folder(s):`);
    for (const d of dirs) console.log(c.dim(`  ${relative(ROOT, d)}`));
    if (!(await confirm('Delete them and reinstall?'))) return;
    for (const d of dirs) rmSync(d, { recursive: true, force: true });
    pnpm(['install', '--frozen-lockfile']);
    return;
  }
  const args = {
    standard: ['install'],
    frozen: ['install', '--frozen-lockfile'],
    offline: ['install', '--prefer-offline'],
  }[mode];
  pnpm(args);
}

async function confirmRootInstallation(ws, requested) {
  const nonTooling = requested.filter((r) => !ROOT_TOOLING.has(r.name) && !ws.names.has(r.name));
  console.log(
    c.yellow('Turborepo recommends keeping only repo tooling in the root. Install app and library'),
  );
  console.log(
    c.yellow('dependencies in the package that uses them: it keeps package.json honest, avoids'),
  );
  console.log(
    c.yellow(
      'cache misses for every task when the root changes, and lets `turbo prune` slim Docker images.',
    ),
  );
  if (nonTooling.length) {
    console.log(
      c.yellow(`Not recognized as repo tooling: ${nonTooling.map((r) => r.name).join(', ')}`),
    );
  }
  return confirm('Add to the root anyway?');
}

function collectExistingSpecs(ws, name) {
  const existing = new Map();
  for (const u of usagesOf(ws, name, VERSIONED_FIELDS)) {
    if (NON_VERSION_PROTOCOLS.test(u.spec)) continue;
    existing.set(u.spec, [...(existing.get(u.spec) ?? []), u.pkg.name]);
  }
  return existing;
}

async function resolveExternalSpec(ws, r) {
  if (r.version) {
    return { spec: `${r.name}@${r.version}`, newToCatalog: true };
  }
  if (ws.catalog.has(r.name)) {
    console.log(
      c.green(
        `${r.name} is in the pnpm catalog (${ws.catalog.get(r.name)}); using "catalog:" so it stays in sync.`,
      ),
    );
    return { spec: `${r.name}@catalog:`, newToCatalog: false };
  }
  const existing = collectExistingSpecs(ws, r.name);
  if (!existing.size) {
    return { spec: r.name, newToCatalog: true };
  }
  const pick = await select(`${r.name} is already used in this workspace. Which version?`, [
    ...[...existing].map(([spec, users]) => ({
      label: `Match ${spec}`,
      value: spec,
      hint: `used by ${users.join(', ')}`,
    })),
    { label: 'Latest from the registry', value: '' },
  ]);
  if (pick === null) return null;
  return { spec: pick ? `${r.name}@${pick}` : r.name, newToCatalog: !pick };
}

async function resolveExternalSpecs(ws, external) {
  const externalSpecs = [];
  let newToCatalog = false;
  for (const r of external) {
    const resolved = await resolveExternalSpec(ws, r);
    if (!resolved) return null;
    externalSpecs.push(resolved.spec);
    if (resolved.newToCatalog) newToCatalog = true;
  }
  return { externalSpecs, newToCatalog };
}

async function promptCatalogOrRangeFlags() {
  console.log(
    c.dim('A pnpm catalog stores one version in pnpm-workspace.yaml; packages reference it as'),
  );
  console.log(
    c.dim(
      '"catalog:", so every package stays on the same version and you upgrade it in one place.',
    ),
  );
  if (await confirm('Save the new external dependencies to the catalog?', true)) {
    return ['--save-catalog'];
  }
  const style = await select('Version range to save', [
    { label: '^1.2.3', value: 'caret', hint: 'default: minor and patch updates' },
    { label: '~1.2.3', value: 'tilde', hint: 'patch updates only' },
    { label: '1.2.3', value: 'exact', hint: 'pinned' },
  ]);
  if (style === null) return null;
  if (style === 'tilde') return ['--tilde'];
  if (style === 'exact') return ['--save-exact'];
  return [];
}

function buildAddCommands({
  ws,
  targets,
  toRoot,
  externalSpecs,
  internalSpecs,
  fieldFlag,
  extraFlags,
}) {
  const members = targets.filter((t) => !t.isRoot);
  const commands = [];
  const scope = (pkgs, root) => (root ? ['-w'] : filterArgs(pkgs));
  for (const [pkgs, root] of [
    [members, false],
    [toRoot ? [ws.root] : [], true],
  ]) {
    if (!pkgs.length) continue;
    if (externalSpecs.length)
      commands.push(['add', ...externalSpecs, fieldFlag, ...extraFlags, ...scope(pkgs, root)]);
    if (internalSpecs.length)
      commands.push(['add', ...internalSpecs, fieldFlag, ...scope(pkgs, root)]);
  }
  return commands;
}

async function addFlow(ws) {
  console.log(
    c.dim(
      'Enter one or more packages, e.g. "zod" or "zod@^3 @repo/ui". Internal packages are detected automatically.',
    ),
  );
  const answer = await ask('Packages to add:');
  if (!answer) return;
  const requested = answer.split(/\s+/).map(parseSpec);

  const targets = await pickPackages(ws, 'Add them to which package(s)?', { includeRoot: true });
  if (!targets) return;

  const toRoot = targets.some((p) => p.isRoot);
  if (toRoot && !(await confirmRootInstallation(ws, requested))) return;

  const field = await select('Dependency type', [
    { label: 'dependencies', value: 'prod', hint: 'needed at runtime' },
    { label: 'devDependencies', value: 'dev', hint: 'build, test, lint and type tooling' },
    {
      label: 'peerDependencies',
      value: 'peer',
      hint: 'for shared libraries, e.g. react in @repo/ui',
    },
    { label: 'optionalDependencies', value: 'optional' },
  ]);
  if (!field) return;
  const fieldFlag = {
    prod: '--save-prod',
    dev: '--save-dev',
    peer: '--save-peer',
    optional: '--save-optional',
  }[field];

  // Internal packages: always the workspace protocol, and never into themselves.
  const internal = requested.filter((r) => ws.names.has(r.name));
  const selfDep = internal.find((r) => targets.some((t) => t.name === r.name));
  if (selfDep) {
    console.log(
      c.red(`${selfDep.name} can't depend on itself. Remove it from the targets and try again.`),
    );
    return;
  }
  const internalSpecs = internal.map((r) => `${r.name}@workspace:*`);

  // External packages: reuse the catalog or an existing version where one exists.
  const external = requested.filter((r) => !ws.names.has(r.name));
  const resolved = await resolveExternalSpecs(ws, external);
  if (!resolved) return;

  let extraFlags = [];
  if (external.length && resolved.newToCatalog) {
    extraFlags = await promptCatalogOrRangeFlags();
    if (extraFlags === null) return;
  }

  const commands = buildAddCommands({
    ws,
    targets,
    toRoot,
    externalSpecs: resolved.externalSpecs,
    internalSpecs,
    fieldFlag,
    extraFlags,
  });
  const ok = await confirmAndRun(commands);
  if (ok && internalSpecs.length) {
    console.log(
      c.green('\nDone. Tasks with dependsOn ["^build"] now build the internal package(s) first.'),
    );
  }
}

async function removeFlow(ws) {
  const answer = await ask('Dependencies to remove (space-separated):');
  if (!answer) return;
  const names = answer.split(/\s+/);

  const declaring = ws.packages.filter((p) =>
    names.some((n) => ALL_FIELDS.some((f) => p.manifest[f]?.[n])),
  );
  if (!declaring.length) {
    console.log(c.yellow('No package in the workspace declares that.'));
    return;
  }
  // Every package that declares it starts ticked; untick any to keep it there.
  const targets = await pickPackages(ws, 'Remove from which package(s)?', {
    includeRoot: declaring.some((p) => p.isRoot),
    preselected: declaring,
  });
  if (!targets) return;

  const commands = [];
  const members = targets.filter((t) => !t.isRoot);
  if (members.length) commands.push(['remove', ...names, ...filterArgs(members)]);
  if (targets.some((t) => t.isRoot)) commands.push(['remove', ...names, '-w']);
  await confirmAndRun(commands);
}

async function updateFlow(ws) {
  const mode = await select('Update dependencies', [
    { label: 'Pick updates within current ranges', value: 'range', hint: 'safe: respects ^ and ~' },
    {
      label: 'Pick updates to latest',
      value: 'latest',
      hint: 'can include majors; check changelogs',
    },
    {
      label: 'Update one dependency everywhere',
      value: 'one',
      hint: 'same version in every package',
    },
  ]);
  if (!mode) return;
  if (mode === 'range') return void pnpm(['update', '-r', '--interactive']);
  if (mode === 'latest') return void pnpm(['update', '-r', '--interactive', '--latest']);

  const name = await ask('Dependency name:');
  if (!name) return;
  const usages = usagesOf(ws, name, VERSIONED_FIELDS);
  if (!usages.length) {
    console.log(c.yellow(`No package uses ${name}.`));
    return;
  }
  for (const u of usages)
    console.log(c.dim(`  ${u.pkg.isRoot ? 'workspace root' : u.pkg.name}: ${u.spec} (${u.field})`));
  if (ws.catalog.has(name)) console.log(c.dim(`  catalog: ${ws.catalog.get(name)}`));
  const target = await ask('Version to update to:', 'latest');
  await confirmAndRun([['update', '-r', `${name}@${target}`]]);
}

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------

function checkPnpmVersion(ws) {
  const wanted = ws.root.manifest.packageManager?.match(/^pnpm@([^+]+)/)?.[1];
  const actual = spawnSync('pnpm', ['--version'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  if (wanted && actual && wanted !== actual) {
    return [
      {
        kind: 'pnpm',
        text: `pnpm ${actual} is running but package.json pins pnpm@${wanted}. Run "corepack enable" so everyone uses the same version.`,
      },
    ];
  }
  return [];
}

function checkRootDeps(ws) {
  const issues = [];
  for (const field of ALL_FIELDS) {
    for (const name of Object.keys(ws.root.manifest[field] ?? {})) {
      if (field !== 'devDependencies' || !ROOT_TOOLING.has(name)) {
        issues.push({
          kind: 'root',
          text: `Root ${field} has "${name}". Move it to the package(s) that use it unless it is repo tooling.`,
        });
      }
    }
  }
  return issues;
}

function checkInternalProtocols(ws) {
  const issues = [];
  for (const pkg of ws.packages) {
    for (const field of ALL_FIELDS) {
      for (const [name, spec] of Object.entries(pkg.manifest[field] ?? {})) {
        if (ws.names.has(name) && !spec.startsWith('workspace:')) {
          issues.push({
            kind: 'internal',
            text: `${pkg.name} depends on internal ${name} as "${spec}"; use "workspace:*".`,
          });
        }
      }
    }
  }
  return issues;
}

function addPackageExternalSpecs(pkg, ws, specsByDep) {
  for (const field of VERSIONED_FIELDS) {
    for (const [name, spec] of Object.entries(pkg.manifest[field] ?? {})) {
      if (ws.names.has(name) || NON_VERSION_PROTOCOLS.test(spec)) continue;
      if (!specsByDep.has(name)) specsByDep.set(name, []);
      specsByDep.get(name).push({ pkg, field, spec });
    }
  }
}

function collectExternalSpecs(ws) {
  const specsByDep = new Map();
  for (const pkg of ws.packages) {
    addPackageExternalSpecs(pkg, ws, specsByDep);
  }
  return specsByDep;
}

function checkExternalVersions(ws) {
  const issues = [];
  const specsByDep = collectExternalSpecs(ws);
  for (const [name, usages] of [...specsByDep].sort(([a], [b]) => a.localeCompare(b))) {
    const distinct = new Set(usages.map((u) => u.spec));
    if (ws.catalog.has(name)) {
      issues.push({
        kind: 'catalog',
        dep: name,
        usages,
        text: `${name} is in the catalog but ${usages.map((u) => u.pkg.name).join(', ')} still pin(s) it directly; use "catalog:".`,
      });
    } else if (distinct.size > 1) {
      const detail = usages
        .map((u) => `${u.pkg.isRoot ? 'root' : u.pkg.name} ${u.spec}`)
        .join(', ');
      issues.push({
        kind: 'mismatch',
        dep: name,
        usages,
        text: `${name} has ${distinct.size} versions: ${detail}`,
      });
    }
  }
  return issues;
}

function checkUnusedCatalogEntries(ws) {
  const issues = [];
  for (const name of ws.catalog.keys()) {
    if (!usagesOf(ws, name).some((u) => u.spec.startsWith('catalog:'))) {
      issues.push({
        kind: 'unusedCatalog',
        text: `Catalog entry "${name}" is not used by any package; remove it from pnpm-workspace.yaml.`,
      });
    }
  }
  return issues;
}

function findIssues(ws) {
  return [
    ...checkPnpmVersion(ws),
    ...checkRootDeps(ws),
    ...checkInternalProtocols(ws),
    ...checkExternalVersions(ws),
    ...checkUnusedCatalogEntries(ws),
  ];
}

function printIssues(issues) {
  if (!issues.length) {
    console.log(c.green('\n✓ No dependency issues found.'));
    return;
  }
  const titles = {
    pnpm: 'pnpm version',
    root: 'Dependencies in the workspace root',
    internal: 'Internal packages without the workspace protocol',
    mismatch: 'Version mismatches',
    catalog: 'Catalog entries not used',
    unusedCatalog: 'Unused catalog entries',
  };
  for (const [kind, title] of Object.entries(titles)) {
    const group = issues.filter((i) => i.kind === kind);
    if (!group.length) continue;
    console.log(`\n${c.bold(c.yellow(`${title} (${group.length})`))}`);
    for (const i of group) console.log(`  • ${i.text}`);
  }
}

async function checkFlow(ws) {
  const issues = findIssues(ws);
  printIssues(issues);
  console.log();

  const fixable = issues.filter((i) => i.kind === 'mismatch' || i.kind === 'catalog');
  if (
    fixable.length &&
    (await confirm(`Align ${fixable.length} dependency version(s) using the pnpm catalog?`))
  ) {
    await alignVersions(ws, fixable);
  }
  if (
    await confirm(
      'Check the lockfile for duplicate versions that could be merged (pnpm dedupe --check)?',
    )
  ) {
    if (!pnpm(['dedupe', '--check']) && (await confirm('Deduplicate now?', true))) pnpm(['dedupe']);
  }
}

async function pickAlignedVersion(issue) {
  const specs = [...new Set(issue.usages.map((u) => u.spec))];
  return select(`Which version should every package use for ${issue.dep}?`, [
    ...specs.map((s) => ({
      label: s,
      value: s,
      hint: issue.usages
        .filter((u) => u.spec === s)
        .map((u) => (u.pkg.isRoot ? 'root' : u.pkg.name))
        .join(', '),
    })),
    {
      label: 'Skip this one',
      value: 'skip',
      hint: 'e.g. a package needs a different major on purpose',
    },
  ]);
}

async function applyAlignmentEdits(catalogEntries, edits) {
  console.log(`\n${c.bold('Planned changes:')}`);
  for (const [name, version] of catalogEntries)
    console.log(`  pnpm-workspace.yaml  catalog: ${name}: ${version}`);
  for (const e of edits)
    console.log(`  ${relative(ROOT, e.pkg.manifestPath)}  ${e.field}.${e.name} → catalog:`);
  if (!(await confirm('Apply these changes and run pnpm install?', true))) return;

  if (catalogEntries.size) writeCatalogEntries(catalogEntries);
  const touched = new Set();
  for (const e of edits) {
    e.pkg.manifest[e.field][e.name] = 'catalog:';
    touched.add(e.pkg);
  }
  for (const pkg of touched) writeJsonPreservingIndent(pkg.manifestPath, pkg.manifest);
  pnpm(['install']);
}

async function alignVersions(ws, issues) {
  const catalogEntries = new Map();
  const edits = []; // { pkg, field, name }

  for (const issue of issues) {
    if (!ws.catalog.has(issue.dep)) {
      const pick = await pickAlignedVersion(issue);
      if (pick === null) return;
      if (pick === 'skip') continue;
      catalogEntries.set(issue.dep, pick);
    }
    for (const u of issue.usages) edits.push({ pkg: u.pkg, field: u.field, name: issue.dep });
  }
  if (!edits.length) return;

  await applyAlignmentEdits(catalogEntries, edits);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function mainMenu() {
  console.log(c.bold('\nWorkspace dependency manager'));
  console.log(c.dim(`pnpm workspace at ${ROOT}`));

  while (true) {
    const ws = loadWorkspace(); // reload each time: the previous action may have changed manifests
    console.log();
    const action = await select(
      'What would you like to do?',
      [
        { label: 'Install dependencies', value: installFlow },
        { label: 'Add dependencies to package(s)', value: addFlow },
        { label: 'Remove dependencies', value: removeFlow },
        { label: 'Update dependencies', value: updateFlow },
        {
          label: 'Check workspace health',
          value: checkFlow,
          hint: 'version mismatches, root deps, catalog',
        },
        { label: 'Show outdated dependencies', value: () => pnpm(['outdated', '-r']) },
        { label: 'Security audit', value: () => pnpm(['audit']) },
        {
          label: 'Why is a package installed?',
          value: async () => {
            const name = await ask('Package name:');
            if (name) pnpm(['why', '-r', name]);
          },
        },
        { label: 'Quit', value: 'quit' },
      ],
      { allowBack: false },
    );
    if (action === 'quit') break;
    try {
      await action(ws);
    } catch (err) {
      if (err.name === 'ExitPromptError') throw err; // Ctrl+C: leave the whole script
      console.log(c.red(`\n${err.message}`));
    }
  }
  process.exit(0);
}

const command = process.argv[2];
if (command === 'check') {
  const issues = findIssues(loadWorkspace());
  printIssues(issues);
  process.exit(issues.length ? 1 : 0);
} else if (command && command !== 'menu') {
  console.log(`Unknown command "${command}". Usage: pnpm deps [check]`);
  process.exit(2);
} else if (!process.stdin.isTTY || !process.stdout.isTTY) {
  console.log('The menu needs an interactive terminal. In CI or scripts, use "pnpm deps check".');
  process.exit(2);
} else {
  try {
    await mainMenu();
  } catch (err) {
    if (err.name !== 'ExitPromptError') throw err;
    process.exit(130); // Ctrl+C
  }
}
