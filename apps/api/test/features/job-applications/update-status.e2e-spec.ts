import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('PATCH /applications/:id/status — updateStatus', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;
  let applicationId: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'app-status@example.com', name: 'Status Tester' });
    cookie = user.cookie;

    const createRes = await request(app.getHttpServer()).post('/applications').set('Cookie', cookie).send({
      companyName: 'Status Corp',
      positionTitle: 'Developer',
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
  it('should update the status and return 200 with the updated record', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', cookie)
      .send({ status: 'INTERVIEW' })
      .expect(200);

    expect(res.body.data.id).toBe(applicationId);
    expect(res.body.data.status).toBe('INTERVIEW');
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('should set rejectedAt when transitioning to REJECTED', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', cookie)
      .send({ status: 'REJECTED' })
      .expect(200);

    expect(res.body.data.status).toBe('REJECTED');
    expect(res.body.data.rejectedAt).not.toBeNull();
  });

  it('should clear rejectedAt when moving away from REJECTED', async () => {
    // First set to REJECTED
    await request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', cookie)
      .send({ status: 'REJECTED' });

    // Then move back to another status
    const res = await request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', cookie)
      .send({ status: 'APPLIED' })
      .expect(200);

    expect(res.body.data.status).toBe('APPLIED');
    expect(res.body.data.rejectedAt).toBeNull();
  });

  it('should accept an optional changedAt timestamp', async () => {
    // The application's status mirrors the *latest* status changelog, so the
    // override must be newer than the changes recorded by the tests above.
    // `new Date()` is a few milliseconds in the past by the time it is
    // validated, which satisfies the "no future timestamps" rule.
    const customDate = new Date().toISOString();

    const res = await request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', cookie)
      .send({ status: 'OFFER', changedAt: customDate })
      .expect(200);

    expect(res.body.data.status).toBe('OFFER');
    // changedAt is stored in the changelog, not directly on the application;
    // verify the status change was accepted
    expect(res.body.data.id).toBe(applicationId);
  });

  // -------------------------------------------------------------------------
  // Authorization
  // -------------------------------------------------------------------------
  it('should return 401 when no session cookie is provided', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .send({ status: 'INTERVIEW' })
      .expect(401);
  });

  it('should return 401 with an invalid session cookie', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .send({ status: 'INTERVIEW' })
      .expect(401);
  });

  // -------------------------------------------------------------------------
  // Ownership
  // -------------------------------------------------------------------------
  it('should return 404 when another user tries to update status', async () => {
    const otherUser = await signUpUser(app, { email: 'status-other@example.com', name: 'Other User' });

    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', otherUser.cookie)
      .send({ status: 'ACCEPTED' })
      .expect(404);
  });

  // -------------------------------------------------------------------------
  // Validation
  // -------------------------------------------------------------------------
  it('should return 400 for invalid status value', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', cookie)
      .send({ status: 'INVALID_STATUS' })
      .expect(400);
  });

  it('should return 400 when status is missing', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', cookie)
      .send({})
      .expect(400);
  });

  it('should return 400 for invalid changedAt format', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', cookie)
      .send({ status: 'INTERVIEW', changedAt: 'not-a-date' })
      .expect(400);
  });

  it('should return 400 when changedAt is in the future', async () => {
    const futureDate = new Date(Date.now() + 86_400_000).toISOString(); // tomorrow

    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}/status`)
      .set('Cookie', cookie)
      .send({ status: 'INTERVIEW', changedAt: futureDate })
      .expect(400);
  });

  // -------------------------------------------------------------------------
  // Not found
  // -------------------------------------------------------------------------
  it('should return 404 for a non-existent application ID', async () => {
    return request(app.getHttpServer())
      .patch('/applications/nonexistent-id-12345/status')
      .set('Cookie', cookie)
      .send({ status: 'INTERVIEW' })
      .expect(404);
  });
});
