import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../db/schema';
import { createAuth } from './better-auth';

const VALID_SECRET = 'a-very-strong-secret-that-is-at-least-32-chars-long';
const VALID_GOOGLE_CLIENT_ID = 'test-google-client-id.apps.googleusercontent.com';
const VALID_GOOGLE_CLIENT_SECRET = 'test-google-client-secret';

function makeConfig(overrides: Record<string, unknown> = {}): ConfigService {
  const values: Record<string, unknown> = {
    NODE_ENV: 'production',
    CORS_ORIGIN: 'https://app.example.com',
    FRONTEND_URL: 'https://app.example.com',
    BETTER_AUTH_URL: 'https://api.example.com',
    BETTER_AUTH_SECRET: VALID_SECRET,
    GOOGLE_CLIENT_ID: VALID_GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: VALID_GOOGLE_CLIENT_SECRET,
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

describe('createAuth Google OAuth & passwordless account deletion (JAT-52)', () => {
  let sendMailMock: jest.Mock;
  let mockMailer: MailerService;

  beforeEach(() => {
    sendMailMock = jest.fn().mockResolvedValue(undefined);
    mockMailer = { sendMail: sendMailMock } as unknown as MailerService;
  });

  it('disables emailAndPassword and registers the Google social provider', () => {
    const auth = createAuth({
      config: makeConfig(),
      db: mockDb,
      mailer: mockMailer,
    });

    expect(auth.options.emailAndPassword?.enabled).toBe(false);
    expect(auth.options.socialProviders?.google).toEqual({
      clientId: VALID_GOOGLE_CLIENT_ID,
      clientSecret: VALID_GOOGLE_CLIENT_SECRET,
    });
  });

  it('throws when GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is missing', () => {
    expect(() =>
      createAuth({
        config: makeConfig({ GOOGLE_CLIENT_ID: undefined }),
        db: mockDb,
        mailer: mockMailer,
      }),
    ).toThrow(/GOOGLE_CLIENT_ID/);

    expect(() =>
      createAuth({
        config: makeConfig({ GOOGLE_CLIENT_SECRET: undefined }),
        db: mockDb,
        mailer: mockMailer,
      }),
    ).toThrow(/GOOGLE_CLIENT_SECRET/);
  });

  it('omits the captcha plugin and legacy sign-in/password hooks', () => {
    const auth = createAuth({
      config: makeConfig(),
      db: mockDb,
      mailer: mockMailer,
    });

    const pluginIds = (auth.options.plugins ?? []).map((p) => p.id);
    expect(pluginIds).not.toContain('captcha');
    expect(auth.options.hooks).toBeUndefined();
  });

  it('configures rateLimit.customRules for Google OAuth and delete-user', () => {
    const auth = createAuth({
      config: makeConfig(),
      db: mockDb,
      mailer: mockMailer,
    });

    expect(auth.options.rateLimit?.customRules).toEqual({
      '/sign-in/social': { window: 60, max: 10 },
      '/callback/google': { window: 60, max: 10 },
      '/delete-user': { window: 3600, max: 3 },
    });
  });

  it('configures user.deleteUser.sendDeleteAccountVerification to send the delete-account email template', async () => {
    const auth = createAuth({
      config: makeConfig({ FRONTEND_URL: 'https://app.example.com' }),
      db: mockDb,
      mailer: mockMailer,
    });

    expect(auth.options.user?.deleteUser?.enabled).toBe(true);
    expect(auth.options.user?.deleteUser?.deleteTokenExpiresIn).toBe(3600);

    const sendVerification = auth.options.user?.deleteUser?.sendDeleteAccountVerification;
    expect(typeof sendVerification).toBe('function');

    await sendVerification?.(
      {
        user: {
          id: 'user-1',
          email: 'user@example.com',
          name: 'Test User',
          emailVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        url: 'https://api.example.com/api/auth/delete-user/callback?token=tok-123',
        token: 'tok-123',
      },
      undefined,
    );

    expect(sendMailMock).toHaveBeenCalledWith({
      to: 'user@example.com',
      subject: 'Confirm account deletion',
      template: 'delete-account',
      context: {
        confirmUrl:
          'https://app.example.com/api/auth/delete-user/callback?token=tok-123&callbackURL=https%3A%2F%2Fapp.example.com%2F%3FaccountDeleted%3Dtrue',
        expiresIn: '1 hour',
      },
    });
  });

  describe('trustedOrigins and email template escaping (JAT-45)', () => {
    it('always includes FRONTEND_URL in trustedOrigins when CORS_ORIGIN differs', () => {
      const auth = createAuth({
        config: makeConfig({
          CORS_ORIGIN: 'https://admin.example.com, https://other.example.com',
          FRONTEND_URL: 'https://app.example.com',
        }),
        db: mockDb,
        mailer: mockMailer,
      });

      expect(auth.options.trustedOrigins).toEqual([
        'https://admin.example.com',
        'https://other.example.com',
        'https://app.example.com',
      ]);
    });

    it('deduplicates FRONTEND_URL when CORS_ORIGIN already contains it', () => {
      const auth = createAuth({
        config: makeConfig({
          CORS_ORIGIN: 'https://app.example.com',
          FRONTEND_URL: 'https://app.example.com',
        }),
        db: mockDb,
        mailer: mockMailer,
      });

      expect(auth.options.trustedOrigins).toEqual(['https://app.example.com']);
    });

    it('falls back to [FRONTEND_URL] when CORS_ORIGIN is empty', () => {
      const auth = createAuth({
        config: makeConfig({
          CORS_ORIGIN: '',
          FRONTEND_URL: 'https://app.example.com',
        }),
        db: mockDb,
        mailer: mockMailer,
      });

      expect(auth.options.trustedOrigins).toEqual(['https://app.example.com']);
    });

    it('registers bearer without mobile-oauth, one-time-token, or expo plugins', () => {
      const auth = createAuth({
        config: makeConfig({ NODE_ENV: 'development' }),
        db: mockDb,
        mailer: mockMailer,
      });

      const pluginIds = (auth.options.plugins ?? []).map((p) => p.id);
      expect(pluginIds).toContain('bearer');
      expect(pluginIds).not.toContain('expo');
      expect(pluginIds).not.toContain('one-time-token');
      expect(pluginIds).not.toContain('mobile-oauth');
      expect(auth.options.trustedOrigins).not.toContain('exp://');
      expect(auth.options.trustedOrigins).not.toContain('exp://**');
    });

    it('HTML-escapes confirmUrl in delete-account.hbs instead of using triple-stache', () => {
      const templatePath = resolve(__dirname, '../mail/templates/delete-account.hbs');
      const template = readFileSync(templatePath, 'utf-8');

      expect(template).not.toMatch(/\{\{\{[^}]*\}\}\}/);
      expect(template).toContain('href="{{confirmUrl}}"');
      expect(template).toContain('>{{confirmUrl}}<');
    });
  });

  describe('databaseHooks.user.create.after', () => {
    it('atomically seeds default settings and an empty applicant profile inside a transaction', async () => {
      const onConflictDoNothing = jest.fn().mockResolvedValue(undefined);
      const values = jest.fn().mockReturnValue({ onConflictDoNothing });
      const insert = jest.fn().mockReturnValue({ values });
      const transaction = jest.fn().mockImplementation(async (callback: (tx: unknown) => Promise<void>) => {
        await callback({ insert });
      });
      const dbMock = { transaction } as unknown as NodePgDatabase<typeof schema>;

      const auth = createAuth({
        config: makeConfig(),
        db: dbMock,
        mailer: mockMailer,
      });

      const afterHook = auth.options.databaseHooks?.user?.create?.after;
      expect(typeof afterHook).toBe('function');

      await afterHook?.({
        id: 'user-new-1',
        email: 'new@example.com',
        name: 'New User',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(transaction).toHaveBeenCalledTimes(1);
      expect(insert).toHaveBeenNthCalledWith(1, schema.settings);
      expect(values).toHaveBeenNthCalledWith(1, {
        userId: 'user-new-1',
        language: 'en',
        defaultCurrency: 'PHP',
        emailNotifications: true,
      });

      expect(insert).toHaveBeenNthCalledWith(2, schema.applicantProfiles);
      expect(values).toHaveBeenNthCalledWith(2, {
        userId: 'user-new-1',
      });
      expect(onConflictDoNothing).toHaveBeenCalledTimes(2);
    });

    it('logs and does not throw if the second insert inside the transaction rejects', async () => {
      const errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      const dbError = new Error('applicant_profiles insert failed');
      const onConflictDoNothing = jest.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(dbError);
      const values = jest.fn().mockReturnValue({ onConflictDoNothing });
      const insert = jest.fn().mockReturnValue({ values });
      const transaction = jest.fn().mockImplementation(async (callback: (tx: unknown) => Promise<void>) => {
        await callback({ insert });
      });
      const dbMock = { transaction } as unknown as NodePgDatabase<typeof schema>;

      const auth = createAuth({
        config: makeConfig(),
        db: dbMock,
        mailer: mockMailer,
      });

      const afterHook = auth.options.databaseHooks?.user?.create?.after;

      await expect(
        afterHook?.({
          id: 'user-new-2',
          email: 'new2@example.com',
          name: 'New User 2',
          emailVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ).resolves.toBeUndefined();

      expect(transaction).toHaveBeenCalledTimes(1);
      expect(insert).toHaveBeenCalledTimes(2);
      expect(errorSpy).toHaveBeenCalledWith(
        'Failed to seed default settings and applicant profile on user creation',
        dbError.stack,
      );

      errorSpy.mockRestore();
    });
  });
});
