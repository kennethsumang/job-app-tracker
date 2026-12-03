/**
 * Environment variable validation and type-safe configuration.
 *
 * Validates all required env vars at startup using NestJS ConfigModule's
 * `validate` callback. If any required variable is missing or invalid,
 * the application will refuse to start with a clear error message.
 */

export interface EnvConfig {
  /** Application */
  NODE_ENV: string;
  PORT: number;
  CORS_ORIGIN: string;
  /** Trust X-Forwarded-For for rate limiting (set true behind a reverse proxy). */
  TRUST_PROXY: boolean;
  /** Maximum accepted request body size (e.g. "100kb", "1mb"). */
  MAX_BODY_SIZE: string;

  /** Database */
  DATABASE_URL: string;

  /** Better Auth */
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;

  /** Frontend */
  FRONTEND_URL: string;

  /** Turnstile */
  TURNSTILE_SECRET_KEY: string;

  /** Mailer / SMTP */
  MAIL_HOST: string;
  MAIL_PORT: number;
  MAIL_SECURE: boolean;
  MAIL_USER: string;
  MAIL_PASSWORD: string;
  MAIL_FROM: string;
}

/**
 * Validate and transform raw environment variables into a typed config object.
 * Throws if any required variable is missing or has an invalid type.
 */
export function validateEnv(env: Record<string, unknown>): EnvConfig {
  const port = intVar(env, 'PORT', { fallback: 3000 });

  const config: EnvConfig = {
    NODE_ENV: stringVar(env, 'NODE_ENV', { fallback: 'development' }),
    PORT: port,
    CORS_ORIGIN: corsOriginVar(env),
    TRUST_PROXY: boolVar(env, 'TRUST_PROXY', { fallback: false }),
    MAX_BODY_SIZE: stringVar(env, 'MAX_BODY_SIZE', { fallback: '100kb' }),

    DATABASE_URL: stringVar(env, 'DATABASE_URL'),

    BETTER_AUTH_SECRET: betterAuthSecretVar(env),
    BETTER_AUTH_URL: stringVar(env, 'BETTER_AUTH_URL', {
      fallback: `http://localhost:${port}`,
    }),

    FRONTEND_URL: stringVar(env, 'FRONTEND_URL', { fallback: 'http://localhost:3000' }),

    TURNSTILE_SECRET_KEY: stringVar(env, 'TURNSTILE_SECRET_KEY', { fallback: '' }),

    MAIL_HOST: stringVar(env, 'MAIL_HOST', { fallback: 'smtp.example.com' }),
    MAIL_PORT: intVar(env, 'MAIL_PORT', { fallback: 587 }),
    MAIL_SECURE: boolVar(env, 'MAIL_SECURE', { fallback: false }),
    MAIL_USER: stringVar(env, 'MAIL_USER', { fallback: '' }),
    MAIL_PASSWORD: stringVar(env, 'MAIL_PASSWORD', { fallback: '' }),
    MAIL_FROM: stringVar(env, 'MAIL_FROM', { fallback: 'noreply@example.com' }),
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

/**
 * Extract CORS_ORIGIN.
 *
 * Fail-closed: in production this variable is required and the app refuses to
 * start rather than silently falling back to `*`. In development it defaults
 * to `*` for convenience.
 */
function corsOriginVar(env: Record<string, unknown>): string {
  const raw = env.CORS_ORIGIN;

  if (typeof raw === 'string' && raw !== '') {
    return raw;
  }

  if (env.NODE_ENV === 'production') {
    throw new MissingVarError('CORS_ORIGIN', 'string (required in production)');
  }

  return '*';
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
