import { INestApplication, ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter';
import { ResponseInterceptor } from '../../src/common/interceptors/response.interceptor';
import { DrizzleService } from '../../src/db/drizzle.service';
import { account, jobApplications, session, settings, users, verification } from '../../src/db/schema';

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
  await drizzle.db.delete(settings);
  await drizzle.db.delete(verification);
  await drizzle.db.delete(session);
  await drizzle.db.delete(account);
  await drizzle.db.delete(users);
}

// ---------------------------------------------------------------------------
// Auth helpers (better-auth cookie-based sessions)
// ---------------------------------------------------------------------------

export interface AuthUser {
  /** The `better-auth.session_token` cookie value (full `name=value` pair). */
  cookie: string;
  userId: string;
  email: string;
  password: string;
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
 * Register a new user via better-auth's native sign-up endpoint and return the
 * session cookie plus user details. The Cloudflare Turnstile test secret is
 * used, so the `x-captcha-response` header always passes.
 */
export async function signUpUser(
  app: INestApplication,
  overrides: Partial<{ name: string; email: string; password: string }> = {},
): Promise<AuthUser> {
  const email = overrides.email ?? `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  const password = overrides.password ?? 'Password123!';
  const name = overrides.name ?? 'Test User';

  const res = await request(app.getHttpServer())
    .post('/api/auth/sign-up/email')
    .set('x-captcha-response', 'test-turnstile-token')
    .send({ name, email, password })
    .expect(200);

  return {
    cookie: extractSessionCookie(res),
    userId: res.body.user.id,
    email,
    password,
  };
}

/** Sign in an existing user and return the session cookie. */
export async function signInUser(app: INestApplication, email: string, password: string): Promise<string> {
  const res = await request(app.getHttpServer())
    .post('/api/auth/sign-in/email')
    .set('x-captcha-response', 'test-turnstile-token')
    .send({ email, password })
    .expect(200);

  return extractSessionCookie(res);
}
