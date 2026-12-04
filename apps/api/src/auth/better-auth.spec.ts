import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type * as schema from '../db/schema';
import { createAuth } from './better-auth';

const VALID_SECRET = 'a-very-strong-secret-that-is-at-least-32-chars-long';
const VALID_TURNSTILE_SECRET = '0x4AAAAAA_valid_production_turnstile_secret_key';
const CLOUDFLARE_TEST_KEYS = [
  '1x0000000000000000000000000000000AA',
  '2x0000000000000000000000000000000AA',
  '3x0000000000000000000000000000000AA',
] as const;

function makeConfig(overrides: Record<string, unknown> = {}): ConfigService {
  const values: Record<string, unknown> = {
    NODE_ENV: 'production',
    CORS_ORIGIN: 'https://app.example.com',
    FRONTEND_URL: 'https://app.example.com',
    BETTER_AUTH_URL: 'https://api.example.com',
    BETTER_AUTH_SECRET: VALID_SECRET,
    TURNSTILE_SECRET_KEY: VALID_TURNSTILE_SECRET,
    ...overrides,
  };

  return {
    get: (key: string) => values[key],
    getOrThrow: (key: string) => {
      if (values[key] === undefined) {
        throw new Error(`Missing config key: ${key}`);
      }
      return values[key];
    },
  } as unknown as ConfigService;
}

const mockDb = {} as NodePgDatabase<typeof schema>;
const mockMailer = { sendMail: jest.fn() } as unknown as MailerService;

describe('createAuth sign-in account limiter hooks (JAT-20)', () => {
  it('registers before and after hooks for per-account failed sign-in lockout tracking', () => {
    const auth = createAuth({
      config: makeConfig(),
      db: mockDb,
      mailer: mockMailer,
    });

    expect(typeof auth.options.hooks?.before).toBe('function');
    expect(typeof auth.options.hooks?.after).toBe('function');
  });
});

describe('createAuth Turnstile CAPTCHA enforcement (JAT-27)', () => {
  it.each([undefined, '', '   '])(
    'throws in production when TURNSTILE_SECRET_KEY is missing or empty (%j)',
    (value) => {
      expect(() =>
        createAuth({
          config: makeConfig({ NODE_ENV: 'production', TURNSTILE_SECRET_KEY: value }),
          db: mockDb,
          mailer: mockMailer,
        }),
      ).toThrow(/TURNSTILE_SECRET_KEY/);
    },
  );

  it.each(CLOUDFLARE_TEST_KEYS)('throws in production when TURNSTILE_SECRET_KEY is Cloudflare test key "%s"', (key) => {
    expect(() =>
      createAuth({
        config: makeConfig({ NODE_ENV: 'production', TURNSTILE_SECRET_KEY: key }),
        db: mockDb,
        mailer: mockMailer,
      }),
    ).toThrow(/TURNSTILE_SECRET_KEY/);
  });

  it('registers the captcha plugin in production with a valid non-test secret key', () => {
    const auth = createAuth({
      config: makeConfig({ NODE_ENV: 'production', TURNSTILE_SECRET_KEY: VALID_TURNSTILE_SECRET }),
      db: mockDb,
      mailer: mockMailer,
    });

    const pluginIds = (auth.options.plugins ?? []).map((p) => p.id);
    expect(pluginIds).toContain('captcha');
  });

  it.each(['development', 'test'])('omits the captcha plugin without throwing in %s when key is empty', (envName) => {
    const auth = createAuth({
      config: makeConfig({ NODE_ENV: envName, TURNSTILE_SECRET_KEY: '' }),
      db: mockDb,
      mailer: mockMailer,
    });

    const pluginIds = (auth.options.plugins ?? []).map((p) => p.id);
    expect(pluginIds).not.toContain('captcha');
  });
});
