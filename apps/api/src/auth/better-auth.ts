import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import { createId } from '@paralleldrive/cuid2';
import { type BetterAuthPlugin, betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { bearer, openAPI } from 'better-auth/plugins';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../db/schema';

export interface CreateAuthDeps {
  config: ConfigService;
  db: NodePgDatabase<typeof schema>;
  mailer: MailerService;
}

const DELETE_ACCOUNT_TOKEN_EXPIRES_IN_SECONDS = 60 * 60; // 1 hour
const authLogger = new Logger('BetterAuth');

/**
 * Builds the better-auth instance with the application's database, mailer and
 * environment configuration.
 *
 * better-auth's default handling is prioritized:
 * - Google OAuth 2.0 social authentication only (email/password disabled).
 * - DB-backed cookie sessions (7-day expiry / 1-day updateAge defaults).
 * - Native `/api/auth/*` endpoints (`sign-in/social`, `callback/google`,
 *   `get-session`, `sign-out`, `delete-user`, `delete-user/callback`).
 * - Email-verified self-service account deletion via `MailerService`.
 */
export function createAuth({ config, db, mailer }: CreateAuthDeps) {
  const isProduction = config.get<string>('NODE_ENV') === 'production';
  const corsOrigin = config.get<string>('CORS_ORIGIN') ?? '';
  const frontendUrl = config.get<string>('FRONTEND_URL') ?? 'http://localhost:5173';
  const googleClientId = config.getOrThrow<string>('GOOGLE_CLIENT_ID');
  const googleClientSecret = config.getOrThrow<string>('GOOGLE_CLIENT_SECRET');

  const parsedCorsOrigins = corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0 && origin !== '*');
  const normalizedFrontendUrl = frontendUrl.trim();
  const trustedOrigins = Array.from(
    new Set([...parsedCorsOrigins, ...(normalizedFrontendUrl.length > 0 ? [normalizedFrontendUrl] : [])]),
  );

  const plugins: BetterAuthPlugin[] = [bearer(), ...(!isProduction ? [openAPI()] : [])];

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
          input: false, // not writable via Better Auth /api/auth/*; updated via PATCH /api/users/me with ISO 4217 validation
        },
      },
      deleteUser: {
        enabled: true,
        deleteTokenExpiresIn: DELETE_ACCOUNT_TOKEN_EXPIRES_IN_SECONDS,
        sendDeleteAccountVerification: async ({ user, token }) => {
          const confirmUrl = new URL('/api/auth/delete-user/callback', frontendUrl);
          confirmUrl.searchParams.set('token', token);
          confirmUrl.searchParams.set('callbackURL', `${frontendUrl.replace(/\/$/, '')}/?accountDeleted=true`);

          await mailer.sendMail({
            to: user.email,
            subject: 'Confirm account deletion',
            template: 'delete-account',
            context: {
              confirmUrl: confirmUrl.toString(),
              expiresIn: '1 hour',
            },
          });
        },
      },
    },
    emailAndPassword: {
      enabled: false,
    },
    socialProviders: {
      google: {
        clientId: googleClientId,
        clientSecret: googleClientSecret,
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
        '/sign-in/social': { window: 60, max: 10 },
        '/callback/google': { window: 60, max: 10 },
        '/delete-user': { window: 3600, max: 3 },
      },
    },
    plugins,
    databaseHooks: {
      user: {
        create: {
          // Seed default user settings and an empty applicant profile on first
          // sign-in (replaces the old EventEmitter UserCreatedListener).
          after: async (user) => {
            try {
              await db.transaction(async (tx) => {
                await tx
                  .insert(schema.settings)
                  .values({
                    userId: user.id,
                    language: 'en',
                    defaultCurrency: (user as { defaultCurrency?: string }).defaultCurrency ?? 'PHP',
                    emailNotifications: true,
                  })
                  .onConflictDoNothing();

                await tx
                  .insert(schema.applicantProfiles)
                  .values({
                    userId: user.id,
                  })
                  .onConflictDoNothing();
              });
            } catch (error) {
              authLogger.error(
                'Failed to seed default settings and applicant profile on user creation',
                error instanceof Error ? error.stack : String(error),
              );
            }
          },
        },
      },
    },
  });
}
