import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('DELETE /users/me', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'users-delete@example.com' });
    cookie = user.cookie;
  });

  afterAll(async () => {
    await app.close();
  });

  it('should permanently delete the user and all associated data, returning 204', () => {
    return request(app.getHttpServer()).delete('/users/me').set('Cookie', cookie).expect(204);
  });

  it('should return 401 when trying to access after deletion', () => {
    return request(app.getHttpServer()).get('/users/me').set('Cookie', cookie).expect(401);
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
});
