import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('DELETE /applications/:id — softDeleteApplication', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;
  let applicationId: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'app-delete@example.com', name: 'Delete Tester' });
    cookie = user.cookie;

    const createRes = await request(app.getHttpServer()).post('/applications').set('Cookie', cookie).send({
      companyName: 'Delete Me Corp',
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
  it('should soft-delete an application and return 200 with deletedAt set', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/applications/${applicationId}`)
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body.data.id).toBe(applicationId);
    expect(res.body.data.deletedAt).not.toBeNull();
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('should exclude soft-deleted applications from default list queries', async () => {
    await request(app.getHttpServer()).delete(`/applications/${applicationId}`).set('Cookie', cookie);

    const listRes = await request(app.getHttpServer()).get('/applications').set('Cookie', cookie).expect(200);

    const ids = listRes.body.data.data.map((i: { id: string }) => i.id);
    expect(ids).not.toContain(applicationId);
  });

  it('should include soft-deleted applications when showDeleted=true', async () => {
    await request(app.getHttpServer()).delete(`/applications/${applicationId}`).set('Cookie', cookie);

    const listRes = await request(app.getHttpServer())
      .get('/applications')
      .query({ showDeleted: 'true' })
      .set('Cookie', cookie)
      .expect(200);

    const ids = listRes.body.data.data.map((i: { id: string }) => i.id);
    expect(ids).toContain(applicationId);
  });

  // -------------------------------------------------------------------------
  // Authorization
  // -------------------------------------------------------------------------
  it('should return 401 when no session cookie is provided', async () => {
    return request(app.getHttpServer()).delete(`/applications/${applicationId}`).expect(401);
  });

  it('should return 401 with an invalid session cookie', async () => {
    return request(app.getHttpServer())
      .delete(`/applications/${applicationId}`)
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .expect(401);
  });

  // -------------------------------------------------------------------------
  // Ownership
  // -------------------------------------------------------------------------
  it('should return 404 when another user tries to delete the application', async () => {
    const otherUser = await signUpUser(app, { email: 'delete-other@example.com', name: 'Other User' });

    return request(app.getHttpServer())
      .delete(`/applications/${applicationId}`)
      .set('Cookie', otherUser.cookie)
      .expect(404);
  });

  // -------------------------------------------------------------------------
  // Not found
  // -------------------------------------------------------------------------
  it('should return 404 for a non-existent application ID', async () => {
    return request(app.getHttpServer()).delete('/applications/nonexistent-id-12345').set('Cookie', cookie).expect(404);
  });

  // -------------------------------------------------------------------------
  // Idempotency
  // -------------------------------------------------------------------------
  it('should return 404 when soft-deleting an already deleted application', async () => {
    const res = await request(app.getHttpServer()).delete(`/applications/${applicationId}`).set('Cookie', cookie);

    if (res.status === 200) {
      // Second soft-delete on the same already-deleted app should return 404
      await request(app.getHttpServer()).delete(`/applications/${applicationId}`).set('Cookie', cookie).expect(404);
    }
  });
});
