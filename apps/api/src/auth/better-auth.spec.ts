import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type * as schema from '../db/schema';
import { createAuth } from './better-auth';

const VALID_SECRET = 'a-very-strong-secret-that-is-at-least-32-chars-long';

function makeConfig(overrides: Record<string, unknown> = {}): ConfigService {
  const values: Record<string, unknown> = {
    NODE_ENV: 'production',
    CORS_ORIGIN: 'https://app.example.com',
    FRONTEND_URL: 'https://app.example.com',
    BETTER_AUTH_URL: 'https://api.example.com',
    BETTER_AUTH_SECRET: VALID_SECRET,
    TURNSTILE_SECRET_KEY: '',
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
