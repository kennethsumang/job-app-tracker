import { INestApplication } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { account, jobApplications, session, settings, users } from '../../../src/db/schema';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('DELETE /users/me (email-verified account deletion)', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let mailer: MailerService;
  let sendMailSpy: jest.SpyInstance;
  let cookie: string;
  let userId: string;
  let email: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    mailer = app.get(MailerService);
    await cleanDatabase(drizzle);

    sendMailSpy = jest.spyOn(mailer, 'sendMail').mockResolvedValue(undefined as never);

    const user = await signUpUser(app, { email: 'users-delete@example.com' });
    cookie = user.cookie;
    userId = user.userId;
    email = user.email;

    // Create a job application so we can verify FK cascade on deletion.
    await drizzle.db.insert(jobApplications).values({
      userId,
      companyName: 'Acme Corp',
      positionTitle: 'Software Engineer',
      status: 'APPLIED',
    });
  });

  afterAll(async () => {
    sendMailSpy.mockRestore();
    await app.close();
  });

  it('should return 401 when no session cookie is provided', () => {
    return request(app.getHttpServer()).delete('/users/me').expect(401);
  });

  it('should return 401 when an invalid session cookie is provided', () => {
    return request(app.getHttpServer())
      .delete('/users/me')
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .expect(401);
  });

  it('should send a confirmation email and return 202 while keeping the account active until confirmed', async () => {
    sendMailSpy.mockClear();

    const res = await request(app.getHttpServer()).delete('/users/me').set('Cookie', cookie).expect(202);

    expect(res.body.data).toEqual({ message: 'Verification email sent' });
    expect(sendMailSpy).toHaveBeenCalledTimes(1);

    const mailCall = sendMailSpy.mock.calls[0][0] as {
      to: string;
      subject: string;
      template: string;
      context: { confirmUrl: string; expiresIn: string };
    };
    expect(mailCall.to).toBe(email);
    expect(mailCall.template).toBe('delete-account');
    expect(mailCall.context.confirmUrl).toContain('/api/auth/delete-user/callback?');
    expect(mailCall.context.expiresIn).toBe('1 hour');

    // Account is still active prior to clicking the confirmation link.
    await request(app.getHttpServer()).get('/users/me').set('Cookie', cookie).expect(200);
  });

  it('should reject an invalid confirmation token and preserve the user', async () => {
    await request(app.getHttpServer())
      .get('/api/auth/delete-user/callback')
      .query({ token: 'invalid-token', callbackURL: 'http://localhost:5173/?accountDeleted=true' })
      .set('Cookie', cookie)
      .expect(404);

    await request(app.getHttpServer()).get('/users/me').set('Cookie', cookie).expect(200);
  });

  it('should permanently delete the user, cascade all related records, and clear the session cookie upon valid callback', async () => {
    const mailCall = sendMailSpy.mock.calls[0][0] as { context: { confirmUrl: string } };
    const confirmUrl = new URL(mailCall.context.confirmUrl);
    const token = confirmUrl.searchParams.get('token');
    const callbackURL = confirmUrl.searchParams.get('callbackURL');
    expect(token).toBeTruthy();

    const res = await request(app.getHttpServer())
      .get('/api/auth/delete-user/callback')
      .query({ token, callbackURL })
      .set('Cookie', cookie)
      .expect(302);

    expect(res.headers.location).toBe('http://localhost:5173/?accountDeleted=true');

    const setCookie = (res.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
    expect(setCookie.some((c) => c.startsWith('better-auth.session_token=;'))).toBe(true);

    // Verify user and cascaded records are removed from the database.
    expect(await drizzle.db.select().from(users).where(eq(users.id, userId))).toHaveLength(0);
    expect(await drizzle.db.select().from(account).where(eq(account.userId, userId))).toHaveLength(0);
    expect(await drizzle.db.select().from(session).where(eq(session.userId, userId))).toHaveLength(0);
    expect(await drizzle.db.select().from(settings).where(eq(settings.userId, userId))).toHaveLength(0);
    expect(await drizzle.db.select().from(jobApplications).where(eq(jobApplications.userId, userId))).toHaveLength(0);
  });

  it('should return 401 when trying to access after deletion', () => {
    return request(app.getHttpServer()).get('/users/me').set('Cookie', cookie).expect(401);
  });
});
