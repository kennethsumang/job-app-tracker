import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('GET /applications — listApplications', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'app-list@example.com', name: 'List Tester' });
    cookie = user.cookie;

    // Create several applications for list testing
    const create = (body: Record<string, unknown>) =>
      request(app.getHttpServer()).post('/applications').set('Cookie', cookie).send(body);

    await create({ companyName: 'Acme Corp', positionTitle: 'Engineer', status: 'APPLIED' });
    await create({ companyName: 'Globex Inc', positionTitle: 'Product Manager', status: 'INTERVIEW' });
    await create({ companyName: 'Initech', positionTitle: 'Developer', status: 'OFFER' });
    await create({ companyName: 'Umbrella Corp', positionTitle: 'Scientist', status: 'REJECTED' });
  });

  afterAll(async () => {
    await app.close();
  });

  // -------------------------------------------------------------------------
  // Happy path
  // -------------------------------------------------------------------------
  it('should return 200 with a paginated list of applications', async () => {
    const res = await request(app.getHttpServer()).get('/applications').set('Cookie', cookie).expect(200);

    expect(res.body.data).toHaveProperty('data');
    expect(res.body.data).toHaveProperty('count');
    expect(Array.isArray(res.body.data.data)).toBe(true);
    expect(res.body.data.count).toBeGreaterThanOrEqual(4);
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('should return applications sorted by createdAt descending', async () => {
    const res = await request(app.getHttpServer()).get('/applications').set('Cookie', cookie).expect(200);

    const items = res.body.data.data;
    expect(items.length).toBeGreaterThanOrEqual(2);
    const dates = items.map((i: { createdAt: string }) => new Date(i.createdAt).getTime());
    for (let i = 1; i < dates.length; i++) {
      expect(dates[i - 1]).toBeGreaterThanOrEqual(dates[i]);
    }
  });

  // -------------------------------------------------------------------------
  // Filtering — statuses
  // -------------------------------------------------------------------------
  it('should filter by a single status', async () => {
    const res = await request(app.getHttpServer())
      .get('/applications')
      .query({ statuses: 'APPLIED' })
      .set('Cookie', cookie)
      .expect(200);

    const items = res.body.data.data;
    expect(items.length).toBeGreaterThanOrEqual(1);
    items.forEach((item: { status: string }) => {
      expect(item.status).toBe('APPLIED');
    });
  });

  it('should filter by multiple statuses', async () => {
    const res = await request(app.getHttpServer())
      .get('/applications')
      .query({ statuses: ['APPLIED', 'INTERVIEW'] })
      .set('Cookie', cookie)
      .expect(200);

    const items = res.body.data.data;
    expect(items.length).toBeGreaterThanOrEqual(2);
    items.forEach((item: { status: string }) => {
      expect(['APPLIED', 'INTERVIEW']).toContain(item.status);
    });
  });

  // -------------------------------------------------------------------------
  // Filtering — search
  // -------------------------------------------------------------------------
  it('should search by companyName (case-insensitive)', async () => {
    const res = await request(app.getHttpServer())
      .get('/applications')
      .query({ search: 'acme' })
      .set('Cookie', cookie)
      .expect(200);

    const items = res.body.data.data;
    expect(items.length).toBeGreaterThanOrEqual(1);
    items.forEach((item: { companyName: string }) => {
      expect(item.companyName.toLowerCase()).toContain('acme');
    });
  });

  it('should search by positionTitle (case-insensitive)', async () => {
    const res = await request(app.getHttpServer())
      .get('/applications')
      .query({ search: 'product' })
      .set('Cookie', cookie)
      .expect(200);

    const items = res.body.data.data;
    expect(items.length).toBeGreaterThanOrEqual(1);
    items.forEach((item: { positionTitle: string }) => {
      expect(item.positionTitle.toLowerCase()).toContain('product');
    });
  });

  it('should return empty results when search matches nothing', async () => {
    const res = await request(app.getHttpServer())
      .get('/applications')
      .query({ search: 'zzz-nonexistent-xxx' })
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body.data.data).toHaveLength(0);
    expect(res.body.data.count).toBe(0);
  });

  // -------------------------------------------------------------------------
  // Pagination
  // -------------------------------------------------------------------------
  it('should respect page and limit query params', async () => {
    const res = await request(app.getHttpServer())
      .get('/applications')
      .query({ page: '1', limit: '2' })
      .set('Cookie', cookie)
      .expect(200);

    const items = res.body.data.data;
    expect(items.length).toBeLessThanOrEqual(2);
    expect(res.body.data.count).toBeGreaterThanOrEqual(4);
  });

  // -------------------------------------------------------------------------
  // User isolation
  // -------------------------------------------------------------------------
  it('should only return applications belonging to the authenticated user', async () => {
    // Register a second user and create their own applications
    const otherUser = await signUpUser(app, { email: 'list-other@example.com' });

    await request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', otherUser.cookie)
      .send({ companyName: 'OtherCorp', positionTitle: 'Other Role' });

    // First user should not see second user's applications
    const res = await request(app.getHttpServer()).get('/applications').set('Cookie', cookie).expect(200);

    const companies = res.body.data.data.map((i: { companyName: string }) => i.companyName);
    expect(companies).not.toContain('OtherCorp');
  });

  // -------------------------------------------------------------------------
  // Authorization
  // -------------------------------------------------------------------------
  it('should return 401 when no session cookie is provided', async () => {
    return request(app.getHttpServer()).get('/applications').expect(401);
  });

  it('should return 401 with an invalid session cookie', async () => {
    return request(app.getHttpServer())
      .get('/applications')
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .expect(401);
  });

  // -------------------------------------------------------------------------
  // appliedAt enrichment (derived from status changelog)
  // -------------------------------------------------------------------------
  it('should return appliedAt when filtering by applied-date range', async () => {
    // Step 1: create an application (status defaults to DRAFT — no changelog yet)
    const createRes = await request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({ companyName: 'AppliedAtTest', positionTitle: 'Tester' })
      .expect(201);

    const newAppId: string = createRes.body.data.id;

    // Step 2: transition to APPLIED (records a status changelog with changedAt)
    await request(app.getHttpServer())
      .patch(`/applications/${newAppId}/status`)
      .set('Cookie', cookie)
      .send({ status: 'APPLIED' })
      .expect(200);

    // Step 3: query with a wide date range in UTC covering the changelog time
    const now = new Date();
    const from = new Date(now.getTime() - 3600_000).toISOString(); // 1 hour ago
    const to = new Date(now.getTime() + 3600_000).toISOString(); // 1 hour ahead

    const res = await request(app.getHttpServer())
      .get('/applications')
      .query({ appliedFrom: from, appliedTo: to, timezone: 'UTC' })
      .set('Cookie', cookie)
      .expect(200);

    const items: Array<{ id: string; appliedAt?: string | null }> = res.body.data.data;
    const testApp = items.find((i) => i.id === newAppId);
    expect(testApp).toBeDefined();
    expect(testApp).toHaveProperty('appliedAt');
    expect(testApp!.appliedAt).not.toBeNull();
    // appliedAt should be a valid ISO date string
    expect(() => new Date(testApp!.appliedAt!)).not.toThrow();
  });
});
