import { INestApplication, ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '@thallesp/nestjs-better-auth';
import { makeSignature } from 'better-auth/crypto';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter';
import { ResponseInterceptor } from '../../src/common/interceptors/response.interceptor';
import { DrizzleService } from '../../src/db/drizzle.service';
import {
  account,
  applicantCredentials,
  applicantEducations,
  applicantProfiles,
  applicantWorkExperiences,
  jobApplications,
  session,
  settings,
  users,
  verification,
} from '../../src/db/schema';

export async function createTestingApp(): Promise<INestApplication> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const httpAdapterHost = app.get(HttpAdapterHost);
  app.useGlobalFilters(new HttpExceptionFilter(httpAdapterHost));
  app.useGlobalInterceptors(new ResponseInterceptor());

  await app.init();

  return app;
}

export async function cleanDatabase(drizzle: DrizzleService): Promise<void> {
  await drizzle.db.delete(jobApplications);
  await drizzle.db.delete(applicantCredentials);
  await drizzle.db.delete(applicantEducations);
  await drizzle.db.delete(applicantWorkExperiences);
  await drizzle.db.delete(applicantProfiles);
  await drizzle.db.delete(settings);
  await drizzle.db.delete(verification);
  await drizzle.db.delete(session);
  await drizzle.db.delete(account);
  await drizzle.db.delete(users);
}

// ---------------------------------------------------------------------------
// Auth helpers (better-auth cookie-based sessions for Google OAuth users)
// ---------------------------------------------------------------------------

export interface AuthUser {
  /** The `better-auth.session_token` cookie value (full `name=value` pair). */
  cookie: string;
  userId: string;
  email: string;
}

const SESSION_COOKIE_NAME = 'better-auth.session_token';

/** Extract the better-auth session cookie from a supertest response. */
export function extractSessionCookie(res: request.Response): string {
  const setCookie = (res.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
  const sessionCookie = setCookie.find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`));
  if (!sessionCookie) {
    throw new Error(`No ${SESSION_COOKIE_NAME} cookie found in response`);
  }
  return sessionCookie.split(';')[0];
}

/**
 * Provision a Google-authenticated user and signed Better Auth session cookie
 * via Better Auth's internal adapter (invoking `databaseHooks.user.create.after`
 * so default user settings are seeded automatically).
 */
export async function signUpUser(
  app: INestApplication,
  overrides: Partial<{ name: string; email: string }> = {},
): Promise<AuthUser> {
  const email = overrides.email ?? `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  const name = overrides.name ?? 'Test User';

  const authService = app.get(AuthService);
  const ctx = await authService.instance.$context;

  const createdUser = await ctx.internalAdapter.createUser({
    email,
    name,
    emailVerified: true,
  });

  await ctx.internalAdapter.createAccount({
    userId: createdUser.id,
    providerId: 'google',
    accountId: `google-${createdUser.id}`,
  });

  const createdSession = await ctx.internalAdapter.createSession(createdUser.id);
  const signature = await makeSignature(createdSession.token, ctx.secret);
  const signedToken = encodeURIComponent(`${createdSession.token}.${signature}`);

  return {
    cookie: `${SESSION_COOKIE_NAME}=${signedToken}`,
    userId: createdUser.id,
    email,
  };
}
