import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import { createId } from '@paralleldrive/cuid2';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { captcha, openAPI } from 'better-auth/plugins';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { validateTurnstileSecretKey } from '../common/turnstile-utils';
import * as schema from '../db/schema';
import { SignInAccountLimiter } from './sign-in-account-limiter';

export interface CreateAuthDeps {
  config: ConfigService;
  db: NodePgDatabase<typeof schema>;
  mailer: MailerService;
}

const RESET_PASSWORD_EXPIRES_IN_SECONDS = 60 * 60; // 1 hour

/**
 * Builds the better-auth instance with the application's database, mailer and
 * environment configuration.
 *
 * better-auth's default handling is prioritized:
 * - Email/password auth with scrypt hashing (stored in the `account` table).
 * - DB-backed cookie sessions (7-day expiry / 1-day updateAge defaults).
 * - Native `/api/auth/*` endpoints (sign-up, sign-in, sign-out, password
 *   reset, change-password, ...).
 * - Cloudflare Turnstile via the built-in captcha plugin (only when a secret
 *   is configured).
 */
export function createAuth({ config, db, mailer }: CreateAuthDeps) {
  const isProduction = config.get<string>('NODE_ENV') === 'production';
  const corsOrigin = config.get<string>('CORS_ORIGIN') ?? '';
  const frontendUrl = config.get<string>('FRONTEND_URL') ?? 'http://localhost:5173';
  const turnstileSecretKey = validateTurnstileSecretKey(config.get<string>('TURNSTILE_SECRET_KEY'), { isProduction });

  const signInLimiter = new SignInAccountLimiter();

  const parsedCorsOrigins = corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0 && origin !== '*');
  const trustedOrigins = parsedCorsOrigins.length > 0 ? parsedCorsOrigins : [frontendUrl];

  return betterAuth({
    appName: 'Job App Tracker',
    baseURL: config.getOrThrow<string>('BETTER_AUTH_URL'),
    basePath: '/api/auth',
    secret: config.getOrThrow<string>('BETTER_AUTH_SECRET'),
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: { ...schema, user: schema.users },
    }),
    user: {
      modelName: 'users',
      additionalFields: {
        defaultCurrency: {
          type: 'string',
          required: false,
          defaultValue: 'PHP',
          input: false, // server-owned field; users cannot set it via the API
        },
      },
      deleteUser: {
        enabled: true,
      },
    },
    emailAndPassword: {
      enabled: true,
      resetPasswordTokenExpiresIn: RESET_PASSWORD_EXPIRES_IN_SECONDS,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await mailer.sendMail({
          to: user.email,
          subject: 'Reset your password',
          template: 'reset-password',
          context: {
            resetUrl: url,
            expiresIn: '1 hour',
          },
        });
      },
    },
    trustedOrigins,
    advanced: {
      database: {
        // Keep cuid2 IDs (same generator as the rest of the application)
        generateId: () => createId(),
      },
    },
    rateLimit: {
      enabled: true,
      customRules: {
        '/sign-in/email': { window: 60, max: 5 },
        '/sign-up/email': { window: 3600, max: 3 },
        '/request-password-reset': { window: 3600, max: 3 },
        // Password-guessing protection for the direct Better Auth route
        // (DELETE /users/me is throttled separately by NestJS).
        '/delete-user': { window: 60, max: 5 },
      },
    },
    plugins: [
      ...(!isProduction ? [openAPI()] : []),
      ...(turnstileSecretKey ? [captcha({ provider: 'cloudflare-turnstile', secretKey: turnstileSecretKey })] : []),
    ],
    hooks: {
      // 1. Enforce per-account lockout on /sign-in/email after consecutive failed attempts.
      // 2. Require password re-entry on account deletion, so the direct
      //    POST /api/auth/delete-user route cannot bypass DELETE /users/me.
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-in/email') {
          const body = ctx.body as { email?: unknown } | undefined;
          if (typeof body?.email === 'string') {
            const { locked } = signInLimiter.checkLocked(body.email);
            if (locked) {
              throw new APIError('TOO_MANY_REQUESTS', {
                code: 'TOO_MANY_FAILED_LOGIN_ATTEMPTS',
                message: 'Too many failed sign-in attempts. Please try again later.',
              });
            }
          }
        }

        if (ctx.path === '/delete-user') {
          const body = ctx.body as { password?: unknown } | undefined;
          if (typeof body?.password !== 'string' || body.password.length === 0) {
            throw new APIError('BAD_REQUEST', {
              code: 'PASSWORD_REQUIRED',
              message: 'Password is required to delete your account',
            });
          }
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== '/sign-in/email') {
          return;
        }
        const body = ctx.body as { email?: unknown } | undefined;
        if (typeof body?.email !== 'string') {
          return;
        }
        const returned = ctx.context.returned;
        if (returned instanceof APIError) {
          if (returned.statusCode === 401) {
            signInLimiter.recordFailure(body.email);
          }
          return;
        }
        if (returned !== undefined) {
          signInLimiter.recordSuccess(body.email);
        }
      }),
    },
    databaseHooks: {
      user: {
        create: {
          // Seed default user settings on sign-up (replaces the old
          // EventEmitter UserCreatedListener).
          after: async (user) => {
            await db
              .insert(schema.settings)
              .values({
                userId: user.id,
                language: 'en',
                defaultCurrency: (user as { defaultCurrency?: string }).defaultCurrency ?? 'PHP',
                emailNotifications: true,
              })
              .onConflictDoNothing();
          },
        },
      },
    },
  });
}
