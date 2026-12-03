import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('DELETE /applications/:id/permanent — permanentDeleteApplication', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;
  let applicationId: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'app-permadelete@example.com', name: 'PermaDelete Tester' });
    cookie = user.cookie;

    const createRes = await request(app.getHttpServer()).post('/applications').set('Cookie', cookie).send({
      companyName: 'Purge Me Corp',
      positionTitle: 'Temp Role',
      status: 'APPLIED',
    });
    applicationId = createRes.body.data.id;
  });

  afterAll(async () => {
    await app.close();
  });

  // -------------------------------------------------------------------------
  // Happy path
  // -------------------------------------------------------------------------
  it('should permanently delete an application and return 204 with no body', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/applications/${applicationId}/permanent`)
      .set('Cookie', cookie)
      .expect(204);

    expect(res.body).toEqual({});
  });

  it('should not find the application after permanent deletion', async () => {
    return request(app.getHttpServer()).get(`/applications/${applicationId}`).set('Cookie', cookie).expect(404);
  });

  it('should work on a soft-deleted application too', async () => {
    // Create another app, soft-delete it, then permanently delete it
    const createRes = await request(app.getHttpServer()).post('/applications').set('Cookie', cookie).send({
      companyName: 'SoftDelete Then Purge',
      positionTitle: 'Double Tap',
      status: 'DRAFT',
    });
    const appId2 = createRes.body.data.id;

    await request(app.getHttpServer()).delete(`/applications/${appId2}`).set('Cookie', cookie).expect(200);

    await request(app.getHttpServer()).delete(`/applications/${appId2}/permanent`).set('Cookie', cookie).expect(204);

    return request(app.getHttpServer()).get(`/applications/${appId2}`).set('Cookie', cookie).expect(404);
  });

  // -------------------------------------------------------------------------
  // Authorization
  // -------------------------------------------------------------------------
  it('should return 401 when no session cookie is provided', async () => {
    return request(app.getHttpServer()).delete(`/applications/${applicationId}/permanent`).expect(401);
  });

  it('should return 401 with an invalid session cookie', async () => {
    return request(app.getHttpServer())
      .delete(`/applications/${applicationId}/permanent`)
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .expect(401);
  });

  // -------------------------------------------------------------------------
  // Ownership
  // -------------------------------------------------------------------------
  it('should return 404 when another user tries to permanently delete the application', async () => {
    const otherUser = await signUpUser(app, { email: 'perma-other@example.com', name: 'Other User' });

    return request(app.getHttpServer())
      .delete(`/applications/${applicationId}/permanent`)
      .set('Cookie', otherUser.cookie)
      .expect(404);
  });

  // -------------------------------------------------------------------------
  // Not found
  // -------------------------------------------------------------------------
  it('should return 404 for a non-existent application ID', async () => {
    return request(app.getHttpServer())
      .delete('/applications/nonexistent-id-12345/permanent')
      .set('Cookie', cookie)
      .expect(404);
  });
});
