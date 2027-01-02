/**
 * Environment variable validation and type-safe configuration.
 *
 * Validates all required env vars at startup using NestJS ConfigModule's
 * `validate` callback. If any required variable is missing or invalid,
 * the application will refuse to start with a clear error message.
 */

import { isIP } from 'node:net';

export const VALID_NODE_ENVS = ['development', 'production', 'test'] as const;
export type NodeEnv = (typeof VALID_NODE_ENVS)[number];
export type TrustProxyConfig = false | number | string;

export interface EnvConfig {
  /** Application */
  NODE_ENV: NodeEnv;
  PORT: number;
  CORS_ORIGIN: string;
  /**
   * Express `trust proxy` configuration for resolving client IP behind reverse proxies:
   * - `false` (default): do not trust `X-Forwarded-For`
   * - positive integer (e.g. `1`, `2`): number of trusted proxy hops from the right
   * - comma-separated Express subnets (`loopback`, `linklocal`, `uniquelocal`) or proxy IPs/CIDRs
   */
  TRUST_PROXY: TrustProxyConfig;
  /** Maximum accepted request body size (e.g. "100kb", "1mb"). */
  MAX_BODY_SIZE: string;

  /** Database */
  DATABASE_URL: string;

  /** Better Auth */
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;

  /** Frontend */
  FRONTEND_URL: string;

  /** Google OAuth */
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;

  /** Mailer / SMTP */
  MAIL_HOST: string;
  MAIL_PORT: number;
  MAIL_SECURE: boolean;
  MAIL_USER: string;
  MAIL_PASSWORD: string;
  MAIL_FROM: string;

  /** AI services (OpenAI-compatible providers such as llama.cpp, OpenAI/ChatGPT, OpenCode, etc.) */
  AI_SERVICES_ENABLED: boolean;
  AI_PROVIDER?: string;
  /** Required when AI_SERVICES_ENABLED is true. Accepts a base URL or full .../chat/completions URL. */
  AI_BASE_URL?: string;
  AI_MODEL_NAME: string;
  AI_API_KEY: string;
}

/**
 * Validate and transform raw environment variables into a typed config object.
 * Throws if any required variable is missing or has an invalid type.
 */
export function validateEnv(env: Record<string, unknown>): EnvConfig {
  const nodeEnv = nodeEnvVar(env);
  const isProduction = nodeEnv === 'production';
  const port = intVar(env, 'PORT', { fallback: 3000 });
  const frontendUrl = urlVar(env, 'FRONTEND_URL', {
    isProduction,
    fallback: 'http://localhost:5173',
  });
  const aiServicesEnabled = boolVar(env, 'AI_SERVICES_ENABLED', { fallback: false });

  const config: EnvConfig = {
    NODE_ENV: nodeEnv,
    PORT: port,
    CORS_ORIGIN: corsOriginVar(env, { isProduction, fallback: frontendUrl }),
    TRUST_PROXY: trustProxyVar(env),
    MAX_BODY_SIZE: stringVar(env, 'MAX_BODY_SIZE', { fallback: '100kb' }),

    DATABASE_URL: stringVar(env, 'DATABASE_URL'),

    BETTER_AUTH_SECRET: betterAuthSecretVar(env),
    BETTER_AUTH_URL: urlVar(env, 'BETTER_AUTH_URL', {
      isProduction,
      fallback: `http://localhost:${port}`,
    }),

    FRONTEND_URL: frontendUrl,

    GOOGLE_CLIENT_ID: stringVar(env, 'GOOGLE_CLIENT_ID'),
    GOOGLE_CLIENT_SECRET: stringVar(env, 'GOOGLE_CLIENT_SECRET'),

    MAIL_HOST: stringVar(env, 'MAIL_HOST', { fallback: 'smtp.example.com' }),
    MAIL_PORT: intVar(env, 'MAIL_PORT', { fallback: 587 }),
    MAIL_SECURE: boolVar(env, 'MAIL_SECURE', { fallback: false }),
    MAIL_USER: stringVar(env, 'MAIL_USER', { fallback: '' }),
    MAIL_PASSWORD: stringVar(env, 'MAIL_PASSWORD', { fallback: '' }),
    MAIL_FROM: stringVar(env, 'MAIL_FROM', { fallback: 'noreply@example.com' }),

    AI_SERVICES_ENABLED: aiServicesEnabled,
    AI_PROVIDER: optionalStringVar(env, 'AI_PROVIDER'),
    AI_BASE_URL: aiBaseUrlVar(env, { required: aiServicesEnabled }),
    AI_MODEL_NAME: stringVar(env, 'AI_MODEL_NAME', {
      fallback: 'Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M',
    }),
    AI_API_KEY: stringVar(env, 'AI_API_KEY', { fallback: 'not-needed' }),
  };

  return config;
}

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------

interface Opts {
  /** Fallback value when the variable is missing or empty. */
  fallback?: string | number | boolean;
}

/**
 * Extract a required string variable.
 */
function stringVar(env: Record<string, unknown>, name: string, opts?: Opts): string {
  const raw = env[name];

  if (typeof raw !== 'string' || raw === '') {
    if (opts?.fallback !== undefined) {
      return String(opts.fallback);
    }
    throw new MissingVarError(name, 'string');
  }

  return raw;
}

/**
 * Extract a required integer variable.
 */
function intVar(env: Record<string, unknown>, name: string, opts?: Opts): number {
  const raw = env[name];

  if (raw === undefined || raw === null || raw === '') {
    if (opts?.fallback !== undefined) {
      return Number(opts.fallback);
    }
    throw new MissingVarError(name, 'number (int)');
  }

  const num = Number(raw);
  if (Number.isNaN(num) || !Number.isInteger(num)) {
    throw new TypeError(`Environment variable "${name}" must be a valid integer, got: ${JSON.stringify(raw)}`);
  }

  return num;
}

/**
 * Extract a required boolean variable ("true"/"false" strings accepted).
 */
function boolVar(env: Record<string, unknown>, name: string, opts?: Opts): boolean {
  const raw = env[name];

  if (raw === undefined || raw === null || raw === '') {
    if (opts?.fallback !== undefined) {
      return Boolean(opts.fallback);
    }
    throw new MissingVarError(name, 'boolean ("true" or "false")');
  }

  if (typeof raw !== 'string' || (raw.toLowerCase() !== 'true' && raw.toLowerCase() !== 'false')) {
    throw new TypeError(`Environment variable "${name}" must be "true" or "false", got: ${JSON.stringify(raw)}`);
  }

  return raw.toLowerCase() === 'true';
}

const TRUST_PROXY_NAMED_SUBNETS = new Set(['loopback', 'linklocal', 'uniquelocal']);

function isValidTrustProxyToken(token: string): boolean {
  if (TRUST_PROXY_NAMED_SUBNETS.has(token.toLowerCase())) {
    return true;
  }

  const slashIndex = token.indexOf('/');
  if (slashIndex === -1) {
    return isIP(token) !== 0;
  }

  const ipPart = token.slice(0, slashIndex);
  const prefixPart = token.slice(slashIndex + 1);
  const ipVersion = isIP(ipPart);
  if (ipVersion === 0 || !/^\d+$/.test(prefixPart)) {
    return false;
  }

  const prefix = Number(prefixPart);
  const maxPrefix = ipVersion === 4 ? 32 : 128;
  return prefix >= 0 && prefix <= maxPrefix;
}

/**
 * Extract and validate Express `trust proxy` configuration.
 *
 * Never returns boolean `true` because Express treats `trust proxy: true` as
 * trusting the entire `X-Forwarded-For` chain (left-most IP), which allows
 * clients to spoof their IP and bypass rate limits. Legacy `"true"` maps to
 * `1` trusted proxy hop instead.
 */
function trustProxyVar(env: Record<string, unknown>): TrustProxyConfig {
  const raw = env.TRUST_PROXY;

  if (raw === undefined || raw === null || raw === '') {
    return false;
  }

  if (typeof raw !== 'string') {
    throw new TypeError(
      `Environment variable "TRUST_PROXY" must be "false", a hop count, or proxy CIDRs, got: ${JSON.stringify(raw)}`,
    );
  }

  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();

  if (trimmed === '' || lower === 'false' || lower === '0') {
    return false;
  }

  if (lower === 'true') {
    return 1;
  }

  if (/^[1-9]\d*$/.test(trimmed)) {
    return Number(trimmed);
  }

  const tokens = trimmed.split(',').map((part) => part.trim());
  if (tokens.length > 0 && tokens.every((token) => token.length > 0 && isValidTrustProxyToken(token))) {
    return tokens
      .map((token) => (TRUST_PROXY_NAMED_SUBNETS.has(token.toLowerCase()) ? token.toLowerCase() : token))
      .join(', ');
  }

  throw new TypeError(
    `Environment variable "TRUST_PROXY" must be "false", a positive integer hop count, or comma-separated proxy IPs/CIDRs/subnets, got: ${JSON.stringify(raw)}`,
  );
}

/**
 * Extract and validate NODE_ENV against the allowed environment names.
 * Defaults to "development" when unset so local runs work, while rejecting
 * typos (e.g. "prod") that would otherwise silently bypass production checks.
 */
function nodeEnvVar(env: Record<string, unknown>): NodeEnv {
  const raw = env.NODE_ENV;

  if (raw === undefined || raw === null || raw === '') {
    return 'development';
  }

  if (typeof raw !== 'string' || !VALID_NODE_ENVS.includes(raw as NodeEnv)) {
    throw new Error(
      `Environment variable "NODE_ENV" must be one of ${VALID_NODE_ENVS.join(', ')}, got: ${JSON.stringify(raw)}`,
    );
  }

  return raw as NodeEnv;
}

/**
 * Extract an optional non-empty string variable.
 */
function optionalStringVar(env: Record<string, unknown>, name: string): string | undefined {
  const raw = env[name];
  if (typeof raw !== 'string') {
    return undefined;
  }
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Normalizes an OpenAI-compatible base URL, stripping trailing slashes and any
 * trailing `/chat/completions` segment so both base URLs and direct chat
 * completion URLs work with the OpenAI SDK.
 */
export function normalizeAiBaseUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl.trim());
  const pathname = parsed.pathname
    .replace(/\/+$/, '')
    .replace(/\/chat\/completions$/i, '')
    .replace(/\/+$/, '');
  parsed.pathname = pathname || '/';
  parsed.hash = '';
  const serialized = parsed.toString();
  return pathname ? serialized : serialized.replace(/\/(?=\?|$)/, '');
}

/**
 * Extract, validate, and normalize `AI_BASE_URL`.
 *
 * Required when `AI_SERVICES_ENABLED` is `"true"` (never falls back to a
 * provider's default endpoint). When AI services are disabled, returns
 * `undefined` if unset or empty, and still validates/normalizes if set.
 */
function aiBaseUrlVar(env: Record<string, unknown>, opts: { required: boolean }): string | undefined {
  const raw = env.AI_BASE_URL;

  if (raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '')) {
    if (opts.required) {
      throw new MissingVarError('AI_BASE_URL', 'URL (required when AI_SERVICES_ENABLED is "true")');
    }
    return undefined;
  }

  const candidate = typeof raw === 'string' ? raw.trim() : raw;
  const validated = urlVar({ AI_BASE_URL: candidate }, 'AI_BASE_URL', { isProduction: false });
  return normalizeAiBaseUrl(validated);
}

/**
 * Extract and validate a URL environment variable.
 *
 * In production, the variable is required (no localhost fallback) and must use
 * the `https://` protocol so cookies and auth redirects remain secure.
 */
function urlVar(
  env: Record<string, unknown>,
  name: string,
  opts: { isProduction: boolean; fallback?: string },
): string {
  const raw = env[name];

  if (typeof raw !== 'string' || raw === '') {
    if (!opts.isProduction && opts.fallback !== undefined) {
      return opts.fallback;
    }
    throw new MissingVarError(name, opts.isProduction ? 'https:// URL (required in production)' : 'URL');
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`Environment variable "${name}" must be a valid URL, got: ${JSON.stringify(raw)}`);
  }

  if (opts.isProduction && parsed.protocol !== 'https:') {
    throw new Error(`Environment variable "${name}" must use https:// in production, got: ${JSON.stringify(raw)}`);
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Environment variable "${name}" must use http:// or https://, got: ${JSON.stringify(raw)}`);
  }

  return raw;
}

/**
 * Extract and validate CORS_ORIGIN.
 *
 * Because the API unconditionally enables `credentials: true` for cookie-based
 * auth, wildcard `*` is invalid under the CORS spec and rejected in every
 * environment. In production, CORS_ORIGIN is required and every origin must
 * use `https://`. Outside production, it falls back to FRONTEND_URL.
 */
function corsOriginVar(env: Record<string, unknown>, opts: { isProduction: boolean; fallback: string }): string {
  const raw = env.CORS_ORIGIN;

  if (typeof raw !== 'string' || raw.trim() === '') {
    if (opts.isProduction) {
      throw new MissingVarError('CORS_ORIGIN', 'https:// origin list (required in production)');
    }
    return opts.fallback;
  }

  const origins = raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new MissingVarError('CORS_ORIGIN', 'origin list');
  }

  for (const origin of origins) {
    if (origin === '*') {
      throw new Error('Environment variable "CORS_ORIGIN" cannot be "*" when credentials are enabled.');
    }

    let parsed: URL;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`Environment variable "CORS_ORIGIN" contains an invalid URL: ${JSON.stringify(origin)}`);
    }

    if (opts.isProduction && parsed.protocol !== 'https:') {
      throw new Error(
        `Environment variable "CORS_ORIGIN" must use https:// origins in production, got: ${JSON.stringify(origin)}`,
      );
    }
  }

  return raw;
}

/**
 * Extract and validate BETTER_AUTH_SECRET.
 *
 * Security guideline: the secret must be at least 32 characters long and
 * generated with high entropy (e.g. `openssl rand -base64 32`). The app
 * refuses to start when the secret is missing or too weak.
 */
function betterAuthSecretVar(env: Record<string, unknown>): string {
  const secret = stringVar(env, 'BETTER_AUTH_SECRET');

  if (secret.length < 32) {
    throw new Error(
      `Environment variable "BETTER_AUTH_SECRET" must be at least 32 characters long ` +
        `(got ${secret.length}). Generate one with: openssl rand -base64 32`,
    );
  }

  return secret;
}

/**
 * Error thrown when a required environment variable is missing.
 */
class MissingVarError extends Error {
  constructor(name: string, type: string) {
    super(`Required environment variable "${name}" is missing or empty. Expected type: ${type}.`);
    this.name = 'MissingVarError';
  }
}
