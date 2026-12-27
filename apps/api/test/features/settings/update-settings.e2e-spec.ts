import type { INestApplication } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { settings } from '../../../src/db/schema';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('PATCH /settings', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;
  let userId: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'settings-patch-test@example.com', name: 'Settings Patch Tester' });
    cookie = user.cookie;
    userId = user.userId;

    // The app auto-creates a default settings row on sign-up; update it so the
    // update has a target instead of inserting (which would violate the unique key).
    await drizzle.db
      .update(settings)
      .set({
        language: 'en',
        defaultCurrency: 'PHP',
        defaultSalaryPeriod: 'MONTHLY',
        emailNotifications: true,
      })
      .where(eq(settings.userId, userId));
  });

  afterAll(async () => {
    await app.close();
  });

  it('should return 200 and update the language setting', () => {
    return request(app.getHttpServer())
      .patch('/settings')
      .set('Cookie', cookie)
      .send({ language: 'fr' })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.language).toBe('fr');
        expect(res.body.data.defaultCurrency).toBe('PHP');
        expect(res.body.data.emailNotifications).toBe(true);
        expect(res.body.meta).toHaveProperty('timestamp');
      });
  });

  it('should return 200 and update the default currency', () => {
    return request(app.getHttpServer())
      .patch('/settings')
      .set('Cookie', cookie)
      .send({ defaultCurrency: 'EUR' })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.defaultCurrency).toBe('EUR');
        expect(res.body.data.language).toBe('fr'); // previous update persisted
        expect(res.body.meta).toHaveProperty('timestamp');
      });
  });

  it('should return 200 and update the default salary period', () => {
    return request(app.getHttpServer())
      .patch('/settings')
      .set('Cookie', cookie)
      .send({ defaultSalaryPeriod: 'ANNUAL' })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.defaultSalaryPeriod).toBe('ANNUAL');
        expect(res.body.data.defaultCurrency).toBe('EUR');
        expect(res.body.meta).toHaveProperty('timestamp');
      });
  });

  it('should return 200 and update all settings at once', () => {
    return request(app.getHttpServer())
      .patch('/settings')
      .set('Cookie', cookie)
      .send({
        language: 'ja',
        defaultCurrency: 'JPY',
        defaultSalaryPeriod: 'HOURLY',
        emailNotifications: false,
      })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.language).toBe('ja');
        expect(res.body.data.defaultCurrency).toBe('JPY');
        expect(res.body.data.defaultSalaryPeriod).toBe('HOURLY');
        expect(res.body.data.emailNotifications).toBe(false);
      });
  });

  it('should return 200 when patching with an empty body (no-op)', () => {
    return request(app.getHttpServer())
      .patch('/settings')
      .set('Cookie', cookie)
      .send({})
      .expect(200)
      .expect((res) => {
        expect(res.body.data.language).toBe('ja');
        expect(res.body.data.defaultCurrency).toBe('JPY');
        expect(res.body.data.emailNotifications).toBe(false);
      });
  });

  it('should return 400 when sending invalid field types', () => {
    return request(app.getHttpServer())
      .patch('/settings')
      .set('Cookie', cookie)
      .send({ emailNotifications: 'not-a-boolean' })
      .expect(400);
  });

  it('should return 400 when sending unknown fields', () => {
    return request(app.getHttpServer()).patch('/settings').set('Cookie', cookie).send({ timezone: 'UTC' }).expect(400);
  });

  it('should return 401 when no session cookie is provided', () => {
    return request(app.getHttpServer()).patch('/settings').send({ language: 'en' }).expect(401);
  });
});
