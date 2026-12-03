import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('GET /applications/:id — getApplication', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;
  let applicationId: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'app-get@example.com', name: 'Get Tester' });
    cookie = user.cookie;

    const createRes = await request(app.getHttpServer()).post('/applications').set('Cookie', cookie).send({
      companyName: 'Target Corp',
      positionTitle: 'Senior Developer',
      status: 'INTERVIEW',
      notes: 'Excited about this role',
    });
    applicationId = createRes.body.data.id;
  });

  afterAll(async () => {
    await app.close();
  });

  // -------------------------------------------------------------------------
  // Happy path
  // -------------------------------------------------------------------------
  it('should return 200 with the full application record', async () => {
    const res = await request(app.getHttpServer())
      .get(`/applications/${applicationId}`)
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body.data.id).toBe(applicationId);
    expect(res.body.data.companyName).toBe('Target Corp');
    expect(res.body.data.positionTitle).toBe('Senior Developer');
    expect(res.body.data.status).toBe('INTERVIEW');
    expect(res.body.data.notes).toBe('Excited about this role');
    expect(res.body.data).toHaveProperty('createdAt');
    expect(res.body.data).toHaveProperty('updatedAt');
    expect(res.body.data.userId).toBeDefined();
    // No APPLIED transition was recorded, so the derived date is null.
    expect(res.body.data).toHaveProperty('appliedAt');
    expect(res.body.data.appliedAt).toBeNull();
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('should return appliedAt derived from the first APPLIED changelog', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({
        companyName: 'Applied Corp',
        positionTitle: 'Engineer',
        status: 'APPLIED',
      })
      .expect(201);

    const res = await request(app.getHttpServer())
      .get(`/applications/${createRes.body.data.id}`)
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body.data.appliedAt).not.toBeNull();
    expect(typeof res.body.data.appliedAt).toBe('string');
    expect(Number.isNaN(Date.parse(res.body.data.appliedAt))).toBe(false);
  });

  // -------------------------------------------------------------------------
  // Authorization
  // -------------------------------------------------------------------------
  it('should return 401 when no session cookie is provided', async () => {
    return request(app.getHttpServer()).get(`/applications/${applicationId}`).expect(401);
  });

  it('should return 401 with an invalid session cookie', async () => {
    return request(app.getHttpServer())
      .get(`/applications/${applicationId}`)
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .expect(401);
  });

  // -------------------------------------------------------------------------
  // Ownership — user isolation
  // -------------------------------------------------------------------------
  it('should return 404 when another user tries to access the application', async () => {
    const otherUser = await signUpUser(app, { email: 'get-other@example.com', name: 'Other User' });

    return request(app.getHttpServer())
      .get(`/applications/${applicationId}`)
      .set('Cookie', otherUser.cookie)
      .expect(404);
  });

  // -------------------------------------------------------------------------
  // Not found
  // -------------------------------------------------------------------------
  it('should return 404 for a non-existent application ID', async () => {
    return request(app.getHttpServer()).get('/applications/nonexistent-id-12345').set('Cookie', cookie).expect(404);
  });
});
