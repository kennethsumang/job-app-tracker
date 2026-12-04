import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { validateEnv } from './env.validation';

const VALID_SECRET = 'a-very-strong-secret-that-is-at-least-32-chars-long';
const VALID_TURNSTILE_SECRET = '0x4AAAAAA_valid_production_turnstile_secret_key';
const CLOUDFLARE_TEST_KEYS = [
  '1x0000000000000000000000000000000AA',
  '2x0000000000000000000000000000000AA',
  '3x0000000000000000000000000000000AA',
] as const;

function baseEnv(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    DATABASE_URL: 'postgres://user:pass@localhost:5432/db',
    BETTER_AUTH_SECRET: VALID_SECRET,
    ...overrides,
  };
}

function validProdEnv(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return baseEnv({
    NODE_ENV: 'production',
    CORS_ORIGIN: 'https://app.example.com',
    BETTER_AUTH_URL: 'https://api.example.com',
    FRONTEND_URL: 'https://app.example.com',
    TURNSTILE_SECRET_KEY: VALID_TURNSTILE_SECRET,
    ...overrides,
  });
}

describe('validateEnv (JAT-26 production hardening)', () => {
  describe('NODE_ENV', () => {
    it('defaults to development when unset', () => {
      const config = validateEnv(baseEnv());
      expect(config.NODE_ENV).toBe('development');
    });

    it.each(['development', 'test'])('accepts valid non-production NODE_ENV="%s"', (envName) => {
      const config = validateEnv(baseEnv({ NODE_ENV: envName }));
      expect(config.NODE_ENV).toBe(envName);
    });

    it('accepts NODE_ENV="production" with valid production config', () => {
      const config = validateEnv(validProdEnv());
      expect(config.NODE_ENV).toBe('production');
    });

    it.each(['prod', 'staging', 'PRODUCTION'])('rejects invalid NODE_ENV="%s"', (invalid) => {
      expect(() => validateEnv(baseEnv({ NODE_ENV: invalid }))).toThrow(/NODE_ENV/);
    });
  });

  describe('CORS_ORIGIN', () => {
    it('rejects wildcard "*" in development because credentials are enabled', () => {
      expect(() => validateEnv(baseEnv({ NODE_ENV: 'development', CORS_ORIGIN: '*' }))).toThrow(/CORS_ORIGIN/);
    });

    it('rejects wildcard "*" in production', () => {
      expect(() => validateEnv(validProdEnv({ CORS_ORIGIN: '*' }))).toThrow(/CORS_ORIGIN/);
    });

    it('rejects comma-separated list containing "*"', () => {
      expect(() => validateEnv(validProdEnv({ CORS_ORIGIN: 'https://app.example.com, *' }))).toThrow(/CORS_ORIGIN/);
      expect(() => validateEnv(baseEnv({ NODE_ENV: 'development', CORS_ORIGIN: 'http://localhost:5173,*' }))).toThrow(
        /CORS_ORIGIN/,
      );
    });

    it('defaults to FRONTEND_URL instead of "*" when unset in development', () => {
      const config = validateEnv(baseEnv({ NODE_ENV: 'development' }));
      expect(config.CORS_ORIGIN).toBe('http://localhost:5173');
      expect(config.CORS_ORIGIN).not.toBe('*');
    });

    it('defaults to custom FRONTEND_URL when CORS_ORIGIN is unset in development', () => {
      const config = validateEnv(baseEnv({ NODE_ENV: 'development', FRONTEND_URL: 'http://localhost:4173' }));
      expect(config.CORS_ORIGIN).toBe('http://localhost:4173');
    });

    it('requires CORS_ORIGIN in production', () => {
      expect(() => validateEnv(validProdEnv({ CORS_ORIGIN: undefined }))).toThrow(/CORS_ORIGIN/);
    });

    it('rejects non-HTTPS CORS_ORIGIN in production', () => {
      expect(() => validateEnv(validProdEnv({ CORS_ORIGIN: 'http://app.example.com' }))).toThrow(/CORS_ORIGIN/);
      expect(() =>
        validateEnv(validProdEnv({ CORS_ORIGIN: 'https://app.example.com, http://other.example.com' })),
      ).toThrow(/CORS_ORIGIN/);
    });

    it('accepts comma-separated HTTPS origins in production', () => {
      const config = validateEnv(validProdEnv({ CORS_ORIGIN: 'https://app.example.com, https://admin.example.com' }));
      expect(config.CORS_ORIGIN).toBe('https://app.example.com, https://admin.example.com');
    });
  });

  describe('BETTER_AUTH_URL and FRONTEND_URL', () => {
    it('requires BETTER_AUTH_URL in production', () => {
      expect(() => validateEnv(validProdEnv({ BETTER_AUTH_URL: undefined }))).toThrow(/BETTER_AUTH_URL/);
    });

    it('requires FRONTEND_URL in production', () => {
      expect(() => validateEnv(validProdEnv({ FRONTEND_URL: undefined }))).toThrow(/FRONTEND_URL/);
    });

    it('rejects non-HTTPS BETTER_AUTH_URL in production', () => {
      expect(() => validateEnv(validProdEnv({ BETTER_AUTH_URL: 'http://api.example.com' }))).toThrow(/BETTER_AUTH_URL/);
      expect(() => validateEnv(validProdEnv({ BETTER_AUTH_URL: 'http://localhost:3000' }))).toThrow(/BETTER_AUTH_URL/);
    });

    it('rejects non-HTTPS FRONTEND_URL in production', () => {
      expect(() => validateEnv(validProdEnv({ FRONTEND_URL: 'http://app.example.com' }))).toThrow(/FRONTEND_URL/);
    });

    it('rejects malformed URLs for BETTER_AUTH_URL and FRONTEND_URL', () => {
      expect(() => validateEnv(validProdEnv({ BETTER_AUTH_URL: 'not-a-url' }))).toThrow(/BETTER_AUTH_URL/);
      expect(() => validateEnv(validProdEnv({ FRONTEND_URL: 'not-a-url' }))).toThrow(/FRONTEND_URL/);
    });

    it('uses localhost defaults outside production', () => {
      const config = validateEnv(baseEnv({ NODE_ENV: 'development', PORT: '4000' }));
      expect(config.BETTER_AUTH_URL).toBe('http://localhost:4000');
      expect(config.FRONTEND_URL).toBe('http://localhost:5173');
    });
  });

  describe('TURNSTILE_SECRET_KEY (JAT-27)', () => {
    it.each([undefined, '', '   '])('requires non-empty TURNSTILE_SECRET_KEY in production (got %j)', (value) => {
      expect(() => validateEnv(validProdEnv({ TURNSTILE_SECRET_KEY: value }))).toThrow(/TURNSTILE_SECRET_KEY/);
    });

    it.each(CLOUDFLARE_TEST_KEYS)('rejects Cloudflare test secret key "%s" in production', (testKey) => {
      expect(() => validateEnv(validProdEnv({ TURNSTILE_SECRET_KEY: testKey }))).toThrow(/TURNSTILE_SECRET_KEY/);
      expect(() => validateEnv(validProdEnv({ TURNSTILE_SECRET_KEY: `  ${testKey}  ` }))).toThrow(
        /TURNSTILE_SECRET_KEY/,
      );
    });

    it('accepts a valid non-test TURNSTILE_SECRET_KEY in production and trims whitespace', () => {
      const config = validateEnv(validProdEnv({ TURNSTILE_SECRET_KEY: `  ${VALID_TURNSTILE_SECRET}  ` }));
      expect(config.TURNSTILE_SECRET_KEY).toBe(VALID_TURNSTILE_SECRET);
    });

    it.each(['development', 'test'])('allows empty or missing TURNSTILE_SECRET_KEY in %s', (envName) => {
      expect(validateEnv(baseEnv({ NODE_ENV: envName, TURNSTILE_SECRET_KEY: undefined })).TURNSTILE_SECRET_KEY).toBe(
        '',
      );
      expect(validateEnv(baseEnv({ NODE_ENV: envName, TURNSTILE_SECRET_KEY: '' })).TURNSTILE_SECRET_KEY).toBe('');
      expect(validateEnv(baseEnv({ NODE_ENV: envName, TURNSTILE_SECRET_KEY: '   ' })).TURNSTILE_SECRET_KEY).toBe('');
    });

    it.each(['development', 'test'])('allows Cloudflare test secret keys in %s', (envName) => {
      const config = validateEnv(baseEnv({ NODE_ENV: envName, TURNSTILE_SECRET_KEY: CLOUDFLARE_TEST_KEYS[0] }));
      expect(config.TURNSTILE_SECRET_KEY).toBe(CLOUDFLARE_TEST_KEYS[0]);
    });

    it('does not ship Cloudflare test secret keys in .env.example', () => {
      const envExamplePath = resolve(__dirname, '../../.env.example');
      const envExample = readFileSync(envExamplePath, 'utf-8');
      for (const testKey of CLOUDFLARE_TEST_KEYS) {
        expect(envExample).not.toContain(testKey);
      }
    });
  });

  describe('package.json start:prod script', () => {
    it('explicitly sets NODE_ENV=production', () => {
      const pkgPath = resolve(__dirname, '../../package.json');
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8')) as { scripts?: Record<string, string> };
      expect(pkg.scripts?.['start:prod']).toMatch(/^NODE_ENV=production\s+node\s+dist\/src\/main$/);
    });
  });
});
