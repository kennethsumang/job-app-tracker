import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('DELETE /users/me', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;
  let password: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'users-delete@example.com' });
    cookie = user.cookie;
    password = user.password;
  });

  afterAll(async () => {
    await app.close();
  });

  it('should return 400 when password is missing', () => {
    return request(app.getHttpServer()).delete('/users/me').set('Cookie', cookie).expect(400);
  });

  it('should not allow bypassing the password via the direct better-auth route', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/delete-user')
      .set('Cookie', cookie)
      .send({})
      .expect(400);

    // The user must still exist.
    await request(app.getHttpServer()).get('/users/me').set('Cookie', cookie).expect(200);
  });

  it('should return 400 when password is incorrect', () => {
    return request(app.getHttpServer())
      .delete('/users/me')
      .set('Cookie', cookie)
      .send({ password: 'WrongPassword123!' })
      .expect(400);
  });

  it('should permanently delete the user and clear the session cookie, returning 204', async () => {
    const res = await request(app.getHttpServer())
      .delete('/users/me')
      .set('Cookie', cookie)
      .send({ password })
      .expect(204);

    const setCookie = (res.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
    expect(setCookie.some((c) => c.startsWith('better-auth.session_token=;'))).toBe(true);
  });

  it('should return 401 when trying to access after deletion', () => {
    return request(app.getHttpServer()).get('/users/me').set('Cookie', cookie).expect(401);
  });

  it('should return 401 when no session cookie is provided', () => {
    return request(app.getHttpServer()).delete('/users/me').send({ password }).expect(401);
  });

  it('should return 401 when an invalid session cookie is provided', () => {
    return request(app.getHttpServer())
      .delete('/users/me')
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .send({ password })
      .expect(401);
  });
});
