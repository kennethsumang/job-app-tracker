import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('POST /applications — createApplication', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'app-create@example.com', name: 'Create Tester' });
    cookie = user.cookie;
  });

  afterAll(async () => {
    await app.close();
  });

  // -------------------------------------------------------------------------
  // Happy path
  // -------------------------------------------------------------------------
  it('should create an application and return 201 with the new record', async () => {
    const res = await request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({
        companyName: 'Acme Corp',
        positionTitle: 'Software Engineer',
      })
      .expect(201);

    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.companyName).toBe('Acme Corp');
    expect(res.body.data.positionTitle).toBe('Software Engineer');
    expect(res.body.data.status).toBe('DRAFT'); // default status
    expect(res.body.data.userId).toBeDefined();
    expect(res.body.data).toHaveProperty('createdAt');
    expect(res.body.data).toHaveProperty('updatedAt');
    expect(res.body.data.deletedAt).toBeNull();
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('should create an application with optional fields', async () => {
    const res = await request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({
        companyName: 'Globex Inc',
        positionTitle: 'Product Manager',
        status: 'APPLIED',
        employmentType: 'FULL_TIME',
        workplaceType: 'HYBRID',
        jobLocation: 'San Francisco, CA',
        companyWebsite: 'https://globex.example.com',
        salaryMin: 100000,
        salaryMax: 150000,
        salaryCurrency: 'USD',
        notes: 'Referred by a current employee',
      })
      .expect(201);

    expect(res.body.data.companyName).toBe('Globex Inc');
    expect(res.body.data.positionTitle).toBe('Product Manager');
    expect(res.body.data.status).toBe('APPLIED');
    expect(res.body.data.employmentType).toBe('FULL_TIME');
    expect(res.body.data.workplaceType).toBe('HYBRID');
    expect(res.body.data.jobLocation).toBe('San Francisco, CA');
    expect(res.body.data.companyWebsite).toBe('https://globex.example.com');
    expect(res.body.data.salaryMin).toBe(100000);
    expect(res.body.data.salaryMax).toBe(150000);
    expect(res.body.data.salaryCurrency).toBe('USD');
    expect(res.body.data.notes).toBe('Referred by a current employee');
  });

  // -------------------------------------------------------------------------
  // Authorization
  // -------------------------------------------------------------------------
  it('should return 401 when no session cookie is provided', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .send({ companyName: 'Hacker Corp', positionTitle: 'CEO' })
      .expect(401);
  });

  it('should return 401 with an invalid session cookie', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .send({ companyName: 'Hacker Corp', positionTitle: 'CEO' })
      .expect(401);
  });

  // -------------------------------------------------------------------------
  // Validation
  // -------------------------------------------------------------------------
  it('should return 400 when companyName is missing', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({ positionTitle: 'Engineer' })
      .expect(400);
  });

  it('should return 400 when positionTitle is missing', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({ companyName: 'Acme Corp' })
      .expect(400);
  });

  it('should return 400 when companyName is empty string', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({ companyName: '', positionTitle: 'Engineer' })
      .expect(400);
  });

  it('should return 400 when positionTitle is empty string', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({ companyName: 'Acme Corp', positionTitle: '' })
      .expect(400);
  });

  it('should return 400 for invalid status value', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({
        companyName: 'Acme Corp',
        positionTitle: 'Engineer',
        status: 'INVALID_STATUS',
      })
      .expect(400);
  });

  it('should return 400 for invalid employmentType', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({
        companyName: 'Acme Corp',
        positionTitle: 'Engineer',
        employmentType: 'INVALID_TYPE',
      })
      .expect(400);
  });

  it('should return 400 for invalid workplaceType', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({
        companyName: 'Acme Corp',
        positionTitle: 'Engineer',
        workplaceType: 'INVALID_TYPE',
      })
      .expect(400);
  });

  it('should return 400 for invalid salaryMin (must be integer)', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({
        companyName: 'Acme Corp',
        positionTitle: 'Engineer',
        salaryMin: 'not-a-number',
      })
      .expect(400);
  });

  it('should return 400 for negative salaryMin', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({
        companyName: 'Acme Corp',
        positionTitle: 'Engineer',
        salaryMin: -1,
      })
      .expect(400);
  });

  it('should return 400 for invalid companyWebsite URL', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({
        companyName: 'Acme Corp',
        positionTitle: 'Engineer',
        companyWebsite: 'not-a-url',
      })
      .expect(400);
  });

  it('should return 400 for unknown properties (forbidNonWhitelisted)', async () => {
    return request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({
        companyName: 'Acme Corp',
        positionTitle: 'Engineer',
        injectedField: 'malicious',
      })
      .expect(400);
  });
});
