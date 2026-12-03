import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('PATCH /users/me', () => {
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

  it('should update the user profile and return 200', () => {
    return request(app.getHttpServer())
      .patch('/users/me')
      .set('Cookie', cookie)
      .send({ name: 'Jane Doe', defaultCurrency: 'USD' })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.name).toBe('Jane Doe');
        expect(res.body.data.defaultCurrency).toBe('USD');
        expect(res.body.data.email).toBe('users-test@example.com');
        expect(res.body.data).not.toHaveProperty('password');
      });
  });

  it('should return 400 when extra unknown fields are sent', () => {
    return request(app.getHttpServer())
      .patch('/users/me')
      .set('Cookie', cookie)
      .send({ hackerField: 'malicious' })
      .expect(400);
  });

  it('should return 401 when no session cookie is provided', () => {
    return request(app.getHttpServer()).patch('/users/me').send({ name: 'Nope' }).expect(401);
  });
});
