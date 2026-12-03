import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('PATCH /applications/:id — updateApplication', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;
  let applicationId: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'app-update@example.com', name: 'Update Tester' });
    cookie = user.cookie;

    // Create an application to update
    const createRes = await request(app.getHttpServer()).post('/applications').set('Cookie', cookie).send({
      companyName: 'Original Corp',
      positionTitle: 'Dev',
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
  it('should update an application and return 200 with the updated record', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/applications/${applicationId}`)
      .set('Cookie', cookie)
      .send({ companyName: 'Updated Corp', status: 'INTERVIEW' })
      .expect(200);

    expect(res.body.data.companyName).toBe('Updated Corp');
    expect(res.body.data.status).toBe('INTERVIEW');
    expect(res.body.data.id).toBe(applicationId);
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('should update only the provided fields (partial update)', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/applications/${applicationId}`)
      .set('Cookie', cookie)
      .send({ notes: 'Just updating notes' })
      .expect(200);

    expect(res.body.data.notes).toBe('Just updating notes');
    // Previously updated fields should be preserved
    expect(res.body.data.companyName).toBe('Updated Corp');
  });

  it('should update salary fields', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/applications/${applicationId}`)
      .set('Cookie', cookie)
      .send({ salaryMin: 50000, salaryMax: 90000, salaryCurrency: 'EUR' })
      .expect(200);

    expect(res.body.data.salaryMin).toBe(50000);
    expect(res.body.data.salaryMax).toBe(90000);
    expect(res.body.data.salaryCurrency).toBe('EUR');
  });

  // -------------------------------------------------------------------------
  // Authorization / ownership
  // -------------------------------------------------------------------------
  it('should return 401 when no session cookie is provided', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}`)
      .send({ companyName: 'Hacker Corp' })
      .expect(401);
  });

  it('should return 401 with an invalid session cookie', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}`)
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .send({ companyName: 'Hacker Corp' })
      .expect(401);
  });

  it('should return 404 when another user tries to update the application', async () => {
    const otherUser = await signUpUser(app, { email: 'other-user@example.com', name: 'Other User' });

    // Other user tries to update first user's application
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}`)
      .set('Cookie', otherUser.cookie)
      .send({ companyName: 'Stolen Corp' })
      .expect(404);
  });

  // -------------------------------------------------------------------------
  // Validation
  // -------------------------------------------------------------------------
  it('should return 400 for invalid status value', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}`)
      .set('Cookie', cookie)
      .send({ status: 'INVALID_STATUS' })
      .expect(400);
  });

  it('should return 400 for invalid salaryMin (must be integer)', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}`)
      .set('Cookie', cookie)
      .send({ salaryMin: 'not-a-number' })
      .expect(400);
  });

  it('should return 400 for invalid companyWebsite URL', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}`)
      .set('Cookie', cookie)
      .send({ companyWebsite: 'not-a-url' })
      .expect(400);
  });

  it('should return 400 for unknown properties (forbidNonWhitelisted)', async () => {
    return request(app.getHttpServer())
      .patch(`/applications/${applicationId}`)
      .set('Cookie', cookie)
      .send({ injectedField: 'malicious' })
      .expect(400);
  });

  // -------------------------------------------------------------------------
  // Not found
  // -------------------------------------------------------------------------
  it('should return 404 for a non-existent application ID', async () => {
    return request(app.getHttpServer())
      .patch('/applications/nonexistent-id-12345')
      .set('Cookie', cookie)
      .send({ notes: 'test' })
      .expect(404);
  });
});
