import type { INestApplication } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { settings } from '../../../src/db/schema';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('GET /settings', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;
  let userId: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'settings-test@example.com', name: 'Settings Tester' });
    cookie = user.cookie;
    userId = user.userId;

    // The app auto-creates a default settings row on sign-up; update it to the
    // desired values instead of inserting (which would violate the unique key).
    await drizzle.db
      .update(settings)
      .set({
        language: 'ja',
        defaultCurrency: 'JPY',
        defaultSalaryPeriod: 'ANNUAL',
        emailNotifications: false,
      })
      .where(eq(settings.userId, userId));
  });

  afterAll(async () => {
    await app.close();
  });

  it('should return 200 with the saved settings', () => {
    return request(app.getHttpServer())
      .get('/settings')
      .set('Cookie', cookie)
      .expect(200)
      .expect((res) => {
        expect(res.body.data.language).toBe('ja');
        expect(res.body.data.defaultCurrency).toBe('JPY');
        expect(res.body.data.defaultSalaryPeriod).toBe('ANNUAL');
        expect(res.body.data.emailNotifications).toBe(false);
        expect(res.body.meta).toHaveProperty('timestamp');
      });
  });

  it('should return 401 when no session cookie is provided', () => {
    return request(app.getHttpServer()).get('/settings').expect(401);
  });

  it('should return 401 when an invalid session cookie is provided', () => {
    return request(app.getHttpServer())
      .get('/settings')
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .expect(401);
  });
});
