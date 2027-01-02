import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { normalizeAiBaseUrl, validateEnv } from './env.validation';

const VALID_SECRET = 'a-very-strong-secret-that-is-at-least-32-chars-long';
const VALID_GOOGLE_CLIENT_ID = 'test-google-client-id.apps.googleusercontent.com';
const VALID_GOOGLE_CLIENT_SECRET = 'test-google-client-secret';

function baseEnv(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    DATABASE_URL: 'postgres://user:pass@localhost:5432/db',
    BETTER_AUTH_SECRET: VALID_SECRET,
    GOOGLE_CLIENT_ID: VALID_GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: VALID_GOOGLE_CLIENT_SECRET,
    ...overrides,
  };
}

function validProdEnv(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return baseEnv({
    NODE_ENV: 'production',
    CORS_ORIGIN: 'https://app.example.com',
    BETTER_AUTH_URL: 'https://api.example.com',
    FRONTEND_URL: 'https://app.example.com',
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

  describe('Google OAuth credentials (JAT-52)', () => {
    it.each([undefined, ''])('requires non-empty GOOGLE_CLIENT_ID in development (got %j)', (value) => {
      expect(() => validateEnv(baseEnv({ GOOGLE_CLIENT_ID: value }))).toThrow(/GOOGLE_CLIENT_ID/);
    });

    it.each([undefined, ''])('requires non-empty GOOGLE_CLIENT_ID in production (got %j)', (value) => {
      expect(() => validateEnv(validProdEnv({ GOOGLE_CLIENT_ID: value }))).toThrow(/GOOGLE_CLIENT_ID/);
    });

    it.each([undefined, ''])('requires non-empty GOOGLE_CLIENT_SECRET in development (got %j)', (value) => {
      expect(() => validateEnv(baseEnv({ GOOGLE_CLIENT_SECRET: value }))).toThrow(/GOOGLE_CLIENT_SECRET/);
    });

    it.each([undefined, ''])('requires non-empty GOOGLE_CLIENT_SECRET in production (got %j)', (value) => {
      expect(() => validateEnv(validProdEnv({ GOOGLE_CLIENT_SECRET: value }))).toThrow(/GOOGLE_CLIENT_SECRET/);
    });

    it('returns GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in validated config', () => {
      const config = validateEnv(baseEnv());
      expect(config.GOOGLE_CLIENT_ID).toBe(VALID_GOOGLE_CLIENT_ID);
      expect(config.GOOGLE_CLIENT_SECRET).toBe(VALID_GOOGLE_CLIENT_SECRET);
      expect('TURNSTILE_SECRET_KEY' in config).toBe(false);
    });

    it('does not mention TURNSTILE_SECRET_KEY in .env.example and includes Google OAuth vars', () => {
      const envExamplePath = resolve(__dirname, '../../.env.example');
      const envExample = readFileSync(envExamplePath, 'utf-8');
      expect(envExample).not.toContain('TURNSTILE_SECRET_KEY');
      expect(envExample).toContain('GOOGLE_CLIENT_ID=');
      expect(envExample).toContain('GOOGLE_CLIENT_SECRET=');
    });
  });

  describe('TRUST_PROXY (JAT-23)', () => {
    it('defaults to false when unset, empty, "false", or "0"', () => {
      expect(validateEnv(baseEnv()).TRUST_PROXY).toBe(false);
      expect(validateEnv(baseEnv({ TRUST_PROXY: '' })).TRUST_PROXY).toBe(false);
      expect(validateEnv(baseEnv({ TRUST_PROXY: 'false' })).TRUST_PROXY).toBe(false);
      expect(validateEnv(baseEnv({ TRUST_PROXY: 'FALSE' })).TRUST_PROXY).toBe(false);
      expect(validateEnv(baseEnv({ TRUST_PROXY: '0' })).TRUST_PROXY).toBe(false);
    });

    it('maps legacy "true" to 1 proxy hop instead of unsafe boolean true', () => {
      expect(validateEnv(baseEnv({ TRUST_PROXY: 'true' })).TRUST_PROXY).toBe(1);
      expect(validateEnv(baseEnv({ TRUST_PROXY: 'TRUE' })).TRUST_PROXY).toBe(1);
    });

    it('parses positive integer hop counts', () => {
      expect(validateEnv(baseEnv({ TRUST_PROXY: '1' })).TRUST_PROXY).toBe(1);
      expect(validateEnv(baseEnv({ TRUST_PROXY: '2' })).TRUST_PROXY).toBe(2);
      expect(validateEnv(baseEnv({ TRUST_PROXY: '3' })).TRUST_PROXY).toBe(3);
    });

    it('accepts Express named subnets and comma-separated proxy IPs or CIDRs', () => {
      expect(validateEnv(baseEnv({ TRUST_PROXY: 'loopback' })).TRUST_PROXY).toBe('loopback');
      expect(validateEnv(baseEnv({ TRUST_PROXY: 'loopback, linklocal, uniquelocal' })).TRUST_PROXY).toBe(
        'loopback, linklocal, uniquelocal',
      );
      expect(validateEnv(baseEnv({ TRUST_PROXY: '127.0.0.1, 10.0.0.0/8' })).TRUST_PROXY).toBe('127.0.0.1, 10.0.0.0/8');
      expect(validateEnv(baseEnv({ TRUST_PROXY: '::1, fc00::/7' })).TRUST_PROXY).toBe('::1, fc00::/7');
    });

    it.each(['-1', '1.5', 'invalid-proxy', '10.0.0.0/33', '999.999.999.999', ','])(
      'rejects invalid TRUST_PROXY=%j',
      (invalid) => {
        expect(() => validateEnv(baseEnv({ TRUST_PROXY: invalid }))).toThrow(/TRUST_PROXY/);
      },
    );
  });

  describe('AI_BASE_URL', () => {
    it('allows AI_BASE_URL to be omitted or empty when AI_SERVICES_ENABLED is false', () => {
      expect(validateEnv(baseEnv()).AI_BASE_URL).toBeUndefined();
      expect(validateEnv(baseEnv({ AI_SERVICES_ENABLED: 'false', AI_BASE_URL: '' })).AI_BASE_URL).toBeUndefined();
      expect(validateEnv(baseEnv({ AI_SERVICES_ENABLED: 'false', AI_BASE_URL: '   ' })).AI_BASE_URL).toBeUndefined();
    });

    it.each([undefined, '', '   '])('requires AI_BASE_URL when AI_SERVICES_ENABLED is true (got %j)', (value) => {
      expect(() => validateEnv(baseEnv({ AI_SERVICES_ENABLED: 'true', AI_BASE_URL: value }))).toThrow(/AI_BASE_URL/);
    });

    it('still requires AI_BASE_URL even when AI_PROVIDER is explicitly set', () => {
      expect(() =>
        validateEnv(baseEnv({ AI_SERVICES_ENABLED: 'true', AI_PROVIDER: 'openai', AI_BASE_URL: undefined })),
      ).toThrow(/AI_BASE_URL/);
    });

    it.each(['not-a-url', 'ftp://localhost:8080/v1', 123])(
      'rejects invalid AI_BASE_URL=%j even when AI_SERVICES_ENABLED is false',
      (invalid) => {
        expect(() => validateEnv(baseEnv({ AI_SERVICES_ENABLED: 'false', AI_BASE_URL: invalid }))).toThrow(
          /AI_BASE_URL/,
        );
      },
    );

    it.each([
      ['http://localhost:8080/v1', 'http://localhost:8080/v1'],
      ['http://localhost:8080/v1/', 'http://localhost:8080/v1'],
      ['http://localhost:8080/v1/chat/completions', 'http://localhost:8080/v1'],
      ['http://localhost:8080/v1/chat/completions/', 'http://localhost:8080/v1'],
      ['https://api.openai.com/v1/chat/completions', 'https://api.openai.com/v1'],
      ['https://opencode.ai/zen/v1/chat/completions', 'https://opencode.ai/zen/v1'],
      ['https://opencode.ai/zen/go/v1/CHAT/COMPLETIONS', 'https://opencode.ai/zen/go/v1'],
      ['http://localhost:8080/chat/completions', 'http://localhost:8080'],
      ['http://localhost:8080/', 'http://localhost:8080'],
      ['  https://api.openai.com/v1/chat/completions  ', 'https://api.openai.com/v1'],
      [
        'https://example.openai.azure.com/openai/deployments/gpt-4/chat/completions?api-version=2024-06-01',
        'https://example.openai.azure.com/openai/deployments/gpt-4?api-version=2024-06-01',
      ],
    ])('normalizes AI_BASE_URL %j to %j', (input, expected) => {
      expect(normalizeAiBaseUrl(input)).toBe(expected);
      const config = validateEnv(baseEnv({ AI_SERVICES_ENABLED: 'true', AI_BASE_URL: input }));
      expect(config.AI_BASE_URL).toBe(expected);
    });

    it('accepts http:// AI_BASE_URL in production for internal/local LLM servers', () => {
      const config = validateEnv(
        validProdEnv({ AI_SERVICES_ENABLED: 'true', AI_BASE_URL: 'http://llama:8080/v1/chat/completions' }),
      );
      expect(config.AI_BASE_URL).toBe('http://llama:8080/v1');
    });
  });

  describe('package.json start:prod script', () => {
    it('explicitly sets NODE_ENV=production', () => {
      const pkgPath = resolve(__dirname, '../../package.json');
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8')) as { scripts?: Record<string, string> };
      expect(pkg.scripts?.['start:prod']).toMatch(/^(?:cross-env\s+)?NODE_ENV=production\s+node\s+dist\/src\/main$/);
    });
  });
});
