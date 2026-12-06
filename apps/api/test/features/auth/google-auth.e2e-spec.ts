import { createSign, generateKeyPairSync } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { account, settings, users } from '../../../src/db/schema';
import { cleanDatabase, createTestingApp, extractSessionCookie } from '../../helpers/test-utils';

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function createMockGoogleIdToken(claims: Record<string, unknown>, kid: string) {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const publicJwk = {
    ...publicKey.export({ format: 'jwk' }),
    kid,
    alg: 'RS256',
    use: 'sig',
  };

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid }));
  const payload = base64UrlEncode(JSON.stringify(claims));
  const signingInput = `${header}.${payload}`;
  const signature = createSign('RSA-SHA256').update(signingInput).sign(privateKey).toString('base64url');

  return {
    idToken: `${signingInput}.${signature}`,
    jwks: { keys: [publicJwk] },
  };
}

describe('Google OAuth & Disabled Email/Password Auth (/api/auth)', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/auth/sign-in/social', () => {
    it('returns a Google OAuth authorization URL with PKCE challenge and sets the state cookie', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/sign-in/social')
        .send({
          provider: 'google',
          callbackURL: 'http://localhost:5173/app',
          errorCallbackURL: 'http://localhost:5173/',
        })
        .expect(200);

      expect(res.body.redirect).toBe(true);
      expect(typeof res.body.url).toBe('string');

      const authUrl = new URL(res.body.url);
      expect(authUrl.origin).toBe('https://accounts.google.com');
      expect(authUrl.pathname).toBe('/o/oauth2/v2/auth');
      expect(authUrl.searchParams.get('client_id')).toBeTruthy();
      expect(authUrl.searchParams.get('state')).toBeTruthy();
      expect(authUrl.searchParams.get('code_challenge')).toBeTruthy();
      expect(authUrl.searchParams.get('scope')).toContain('email');

      const setCookie = (res.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
      expect(setCookie.some((c) => c.includes('better-auth.state='))).toBe(true);
    });
  });

  describe('GET /api/auth/callback/google (mocked Google endpoints)', () => {
    let fetchSpy: jest.SpyInstance;

    afterEach(() => {
      fetchSpy?.mockRestore();
    });

    it('provisions a new user, Google account, default settings, and session cookie on valid callback', async () => {
      const initRes = await request(app.getHttpServer())
        .post('/api/auth/sign-in/social')
        .send({
          provider: 'google',
          callbackURL: 'http://localhost:5173/app',
          errorCallbackURL: 'http://localhost:5173/',
        })
        .expect(200);

      const authUrl = new URL(initRes.body.url);
      const state = authUrl.searchParams.get('state');
      const clientId = authUrl.searchParams.get('client_id');
      const stateCookies = (initRes.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
      const cookieHeader = stateCookies.map((c) => c.split(';')[0]).join('; ');

      const now = Math.floor(Date.now() / 1000);
      const googleEmail = 'oauth-callback@example.com';
      const { idToken, jwks } = createMockGoogleIdToken(
        {
          iss: 'https://accounts.google.com',
          aud: clientId,
          sub: 'google-sub-12345',
          email: googleEmail,
          email_verified: true,
          name: 'OAuth Callback User',
          picture: 'https://lh3.googleusercontent.com/a/mock-avatar',
          iat: now,
          exp: now + 3600,
        },
        'test-google-kid',
      );

      const originalFetch = global.fetch;
      fetchSpy = jest.spyOn(global, 'fetch').mockImplementation((input, init) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

        if (url === 'https://oauth2.googleapis.com/token') {
          return Promise.resolve(
            new Response(
              JSON.stringify({
                access_token: 'mock-google-access-token',
                id_token: idToken,
                token_type: 'Bearer',
                expires_in: 3600,
                scope: 'openid email profile',
              }),
              { status: 200, headers: { 'content-type': 'application/json' } },
            ),
          );
        }

        if (url === 'https://www.googleapis.com/oauth2/v3/certs') {
          return Promise.resolve(
            new Response(JSON.stringify(jwks), {
              status: 200,
              headers: { 'content-type': 'application/json' },
            }),
          );
        }

        return originalFetch(input, init);
      });

      const callbackRes = await request(app.getHttpServer())
        .get('/api/auth/callback/google')
        .query({ code: 'mock-google-auth-code', state })
        .set('Cookie', cookieHeader)
        .expect(302);

      expect(callbackRes.headers.location).toBe('http://localhost:5173/app');
      const sessionCookie = extractSessionCookie(callbackRes);

      // Session cookie authenticates subsequent NestJS feature endpoints.
      const meRes = await request(app.getHttpServer()).get('/users/me').set('Cookie', sessionCookie).expect(200);
      expect(meRes.body.data.email).toBe(googleEmail);
      expect(meRes.body.data.name).toBe('OAuth Callback User');

      // Verify user, Google account link, and auto-seeded default settings in DB.
      const [createdUser] = await drizzle.db.select().from(users).where(eq(users.email, googleEmail));
      expect(createdUser).toBeDefined();

      const [linkedAccount] = await drizzle.db.select().from(account).where(eq(account.userId, createdUser.id));
      expect(linkedAccount?.providerId).toBe('google');
      expect(linkedAccount?.accountId).toBe('google-sub-12345');

      const [seededSettings] = await drizzle.db.select().from(settings).where(eq(settings.userId, createdUser.id));
      expect(seededSettings).toMatchObject({
        language: 'en',
        defaultCurrency: 'PHP',
        emailNotifications: true,
      });
    });

    it('redirects to errorCallbackURL with ?error=access_denied when user cancels Google consent', async () => {
      const initRes = await request(app.getHttpServer())
        .post('/api/auth/sign-in/social')
        .send({
          provider: 'google',
          callbackURL: 'http://localhost:5173/app',
          errorCallbackURL: 'http://localhost:5173/',
        })
        .expect(200);

      const authUrl = new URL(initRes.body.url);
      const state = authUrl.searchParams.get('state');
      const stateCookies = (initRes.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
      const cookieHeader = stateCookies.map((c) => c.split(';')[0]).join('; ');

      const callbackRes = await request(app.getHttpServer())
        .get('/api/auth/callback/google')
        .query({ error: 'access_denied', state })
        .set('Cookie', cookieHeader)
        .expect(302);

      expect(callbackRes.headers.location).toBe('http://localhost:5173/?error=access_denied');
    });
  });

  describe('Mobile Expo OAuth flow (JAT-53)', () => {
    let fetchSpy: jest.SpyInstance;

    afterEach(() => {
      fetchSpy?.mockRestore();
    });

    it('rejects non-provider authorizationURLs on /api/auth/expo-authorization-proxy', async () => {
      await request(app.getHttpServer())
        .get('/api/auth/expo-authorization-proxy')
        .query({ authorizationURL: 'https://evil.example.com/oauth?state=abc' })
        .expect(400);
    });

    it('bridges state via /expo-authorization-proxy and redirects to the trusted mobile scheme with a signed session cookie', async () => {
      const initRes = await request(app.getHttpServer())
        .post('/api/auth/sign-in/social')
        .set('expo-origin', 'jobapptracker://')
        .send({
          provider: 'google',
          callbackURL: 'jobapptracker://',
          errorCallbackURL: 'jobapptracker://sign-in',
        })
        .expect(200);

      const authUrl = new URL(initRes.body.url);
      const state = authUrl.searchParams.get('state');
      const clientId = authUrl.searchParams.get('client_id');

      // Mobile system browser hits /expo-authorization-proxy to receive the signed state cookie.
      const proxyRes = await request(app.getHttpServer())
        .get('/api/auth/expo-authorization-proxy')
        .query({ authorizationURL: initRes.body.url })
        .expect(302);

      expect(proxyRes.headers.location).toBe(initRes.body.url);
      const proxyCookies = (proxyRes.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
      const cookieHeader = proxyCookies.map((c) => c.split(';')[0]).join('; ');
      expect(cookieHeader).toContain('better-auth.state=');

      const now = Math.floor(Date.now() / 1000);
      const mobileEmail = 'mobile-oauth@example.com';
      const { idToken, jwks } = createMockGoogleIdToken(
        {
          iss: 'https://accounts.google.com',
          aud: clientId,
          sub: 'google-mobile-sub-999',
          email: mobileEmail,
          email_verified: true,
          name: 'Mobile OAuth User',
          iat: now,
          exp: now + 3600,
        },
        'test-mobile-google-kid',
      );

      const originalFetch = global.fetch;
      fetchSpy = jest.spyOn(global, 'fetch').mockImplementation((input, init) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

        if (url === 'https://oauth2.googleapis.com/token') {
          return Promise.resolve(
            new Response(
              JSON.stringify({
                access_token: 'mock-mobile-google-access-token',
                id_token: idToken,
                token_type: 'Bearer',
                expires_in: 3600,
                scope: 'openid email profile',
              }),
              { status: 200, headers: { 'content-type': 'application/json' } },
            ),
          );
        }

        if (url === 'https://www.googleapis.com/oauth2/v3/certs') {
          return Promise.resolve(
            new Response(JSON.stringify(jwks), {
              status: 200,
              headers: { 'content-type': 'application/json' },
            }),
          );
        }

        return originalFetch(input, init);
      });

      const callbackRes = await request(app.getHttpServer())
        .get('/api/auth/callback/google')
        .query({ code: 'mock-mobile-auth-code', state })
        .set('Cookie', cookieHeader)
        .expect(302);

      const redirectLocation = callbackRes.headers.location as string;
      expect(redirectLocation.startsWith('jobapptracker://')).toBe(true);

      const redirectUrl = new URL(redirectLocation);
      const bridgedCookie = redirectUrl.searchParams.get('cookie') ?? '';
      const sessionMatch = /better-auth\.session_token=[^;,]+/.exec(bridgedCookie);
      expect(sessionMatch).not.toBeNull();

      const meRes = await request(app.getHttpServer()).get('/users/me').set('Cookie', sessionMatch![0]).expect(200);
      expect(meRes.body.data.email).toBe(mobileEmail);
      expect(meRes.body.data.name).toBe('Mobile OAuth User');
    });
  });

  describe('Disabled email/password endpoints', () => {
    it.each([
      ['/api/auth/sign-in/email', { email: 'test@example.com', password: 'Password123!' }, 400],
      ['/api/auth/sign-up/email', { name: 'Test', email: 'test@example.com', password: 'Password123!' }, 400],
      ['/api/auth/request-password-reset', { email: 'test@example.com' }, 400],
      ['/api/auth/reset-password', { newPassword: 'Password123!', token: 'fake-token' }, 400],
      ['/api/auth/change-password', { currentPassword: 'Password123!', newPassword: 'NewPassword123!' }, 401],
    ])('rejects %s', async (path, body, expectedStatus) => {
      await request(app.getHttpServer()).post(path).send(body).expect(expectedStatus);
    });
  });
});
