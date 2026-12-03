import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('GET /users/me', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'users-test@example.com', name: 'John Doe' });
    cookie = user.cookie;
  });

  afterAll(async () => {
    await app.close();
  });

  it('should return 200 with the authenticated user profile', () => {
    return request(app.getHttpServer())
      .get('/users/me')
      .set('Cookie', cookie)
      .expect(200)
      .expect((res) => {
        expect(res.body.data).toHaveProperty('id');
        expect(res.body.data.email).toBe('users-test@example.com');
        expect(res.body.data.name).toBe('John Doe');
        expect(res.body.data).toHaveProperty('defaultCurrency');
        expect(res.body.data).not.toHaveProperty('password');
        expect(res.body.meta).toHaveProperty('timestamp');
      });
  });

  it('should return 401 when no session cookie is provided', () => {
    return request(app.getHttpServer()).get('/users/me').expect(401);
  });

  it('should return 401 when an invalid session cookie is provided', () => {
    return request(app.getHttpServer())
      .get('/users/me')
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .expect(401);
  });
});
