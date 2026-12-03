import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('POST /applications/:id/restore — restoreApplication', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;
  let applicationId: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'app-restore@example.com', name: 'Restore Tester' });
    cookie = user.cookie;

    const createRes = await request(app.getHttpServer()).post('/applications').set('Cookie', cookie).send({
      companyName: 'Restore Me Corp',
      positionTitle: 'Temp Role',
      status: 'APPLIED',
    });
    applicationId = createRes.body.data.id;

    // Soft-delete the application first so we can test restore
    await request(app.getHttpServer()).delete(`/applications/${applicationId}`).set('Cookie', cookie).expect(200);
  });

  afterAll(async () => {
    await app.close();
  });

  // -------------------------------------------------------------------------
  // Happy path
  // -------------------------------------------------------------------------
  it('should restore a soft-deleted application and return 200 with deletedAt null', async () => {
    const res = await request(app.getHttpServer())
      .post(`/applications/${applicationId}/restore`)
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body.data.id).toBe(applicationId);
    expect(res.body.data.deletedAt).toBeNull();
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('should include restored application in default list queries', async () => {
    // The application was restored in the previous test
    const listRes = await request(app.getHttpServer()).get('/applications').set('Cookie', cookie).expect(200);

    const ids = listRes.body.data.data.map((i: { id: string }) => i.id);
    expect(ids).toContain(applicationId);
  });

  // -------------------------------------------------------------------------
  // Authorization
  // -------------------------------------------------------------------------
  it('should return 401 when no session cookie is provided', async () => {
    return request(app.getHttpServer()).post(`/applications/${applicationId}/restore`).expect(401);
  });

  it('should return 401 with an invalid session cookie', async () => {
    return request(app.getHttpServer())
      .post(`/applications/${applicationId}/restore`)
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .expect(401);
  });

  // -------------------------------------------------------------------------
  // Ownership
  // -------------------------------------------------------------------------
  it('should return 404 when another user tries to restore the application', async () => {
    const otherUser = await signUpUser(app, { email: 'restore-other@example.com', name: 'Other User' });

    return request(app.getHttpServer())
      .post(`/applications/${applicationId}/restore`)
      .set('Cookie', otherUser.cookie)
      .expect(404);
  });

  // -------------------------------------------------------------------------
  // Not found
  // -------------------------------------------------------------------------
  it('should return 404 for a non-existent application ID', async () => {
    return request(app.getHttpServer())
      .post('/applications/nonexistent-id-12345/restore')
      .set('Cookie', cookie)
      .expect(404);
  });

  // -------------------------------------------------------------------------
  // Idempotency
  // -------------------------------------------------------------------------
  it('should return 404 when restoring an application that is not soft-deleted', async () => {
    // The application is already restored (deletedAt is null), so restoring again should fail
    await request(app.getHttpServer()).post(`/applications/${applicationId}/restore`).set('Cookie', cookie).expect(404);
  });
});
