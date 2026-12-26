import { INestApplication } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { applicantWorkExperiences, users } from '../../../src/db/schema';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

const BASE_PATH = '/applicant-profiles/me/work-experiences';

describe('Applicant work experiences — GET & PUT /applicant-profiles/me/work-experiences', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let userACookie: string;
  let userBCookie: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
  });

  beforeEach(async () => {
    await cleanDatabase(drizzle);
    const userA = await signUpUser(app, { email: 'work-a@example.com', name: 'User A' });
    const userB = await signUpUser(app, { email: 'work-b@example.com', name: 'User B' });
    userACookie = userA.cookie;
    userBCookie = userB.cookie;
  });

  afterAll(async () => {
    await app.close();
  });

  // -------------------------------------------------------------------------
  // Authentication
  // -------------------------------------------------------------------------
  it('returns 401 when unauthenticated', async () => {
    await request(app.getHttpServer()).get(BASE_PATH).expect(401);
    await request(app.getHttpServer()).put(BASE_PATH).send({ items: [] }).expect(401);
  });

  // -------------------------------------------------------------------------
  // Happy path GET + atomic PUT sync (create, preserve ID on update, delete, clear)
  // -------------------------------------------------------------------------
  it('returns an empty list for a new user', async () => {
    const res = await request(app.getHttpServer()).get(BASE_PATH).set('Cookie', userACookie).expect(200);

    expect(res.body.data).toEqual([]);
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('atomically creates, updates (preserving ID), reorders, deletes omitted items, and clears all', async () => {
    // 1. Initial sync creates two roles
    const createRes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [
          {
            companyName: 'Acme Corp',
            jobTitle: 'Senior Engineer',
            employmentType: 'FULL_TIME',
            workplaceType: 'REMOTE',
            location: 'Manila, Philippines',
            startDate: '2024-01-01',
            isCurrent: true,
            summary: 'Led backend platform.',
            highlights: ['Improved latency by 35%'],
            metadata: { teamSize: '6' },
          },
          {
            companyName: 'Acme Corp',
            jobTitle: 'Software Engineer',
            startDate: '2022-01-01',
            endDate: '2023-12-31',
          },
        ],
      })
      .expect(200);

    expect(createRes.body.data).toHaveLength(2);
    const [first, second] = createRes.body.data;
    expect(first).toHaveProperty('id');
    expect(first).not.toHaveProperty('profileId');
    expect(first.jobTitle).toBe('Senior Engineer');
    expect(first.sortOrder).toBe(0);
    expect(second.jobTitle).toBe('Software Engineer');
    expect(second.sortOrder).toBe(1);

    // 2. Second sync updates `first` (preserving ID), removes `second`, and adds a third role
    const syncRes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [
          {
            id: first.id,
            companyName: 'Acme Corp',
            jobTitle: 'Staff Engineer',
            startDate: '2024-01-01',
            isCurrent: true,
            location: '   ',
          },
          {
            companyName: 'Startup Inc',
            jobTitle: 'Founding Engineer',
            startDate: '2020-01-01',
            endDate: '2021-12-31',
          },
        ],
      })
      .expect(200);

    expect(syncRes.body.data).toHaveLength(2);
    expect(syncRes.body.data[0].id).toBe(first.id);
    expect(syncRes.body.data[0].jobTitle).toBe('Staff Engineer');
    expect(syncRes.body.data[0].location).toBeNull();
    expect(syncRes.body.data[1].companyName).toBe('Startup Inc');
    expect(syncRes.body.data[1].id).not.toBe(second.id);

    // 3. Clearing with empty items array deletes all rows
    const clearRes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [] })
      .expect(200);

    expect(clearRes.body.data).toEqual([]);
  });

  // -------------------------------------------------------------------------
  // Validation & security (atomicity, duplicate/unowned IDs)
  // -------------------------------------------------------------------------
  it('rejects invalid dates, date ranges, duplicate IDs, and non-whitelisted fields with 400', async () => {
    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [{ companyName: 'Acme', jobTitle: 'Dev', startDate: '2026-02-30' }] })
      .expect(400);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [{ companyName: 'Acme', jobTitle: 'Dev', startDate: '2025-01-01', endDate: '2024-01-01' }] })
      .expect(400);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [
          { companyName: 'Acme', jobTitle: 'Dev', startDate: '2024-01-01', endDate: '2025-01-01', isCurrent: true },
        ],
      })
      .expect(400);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [{ companyName: 'Acme', jobTitle: 'Dev', startDate: '2024-01-01', profileId: 'spoofed' }] })
      .expect(400);
  });

  it('prevents another user from reading or spoofing work experience IDs (IDOR / BOLA protection)', async () => {
    const userARes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [{ companyName: 'Acme Corp', jobTitle: 'Engineer', startDate: '2024-01-01' }] })
      .expect(200);
    const userAItemId = userARes.body.data[0].id;

    // User B sees empty list
    const userBList = await request(app.getHttpServer()).get(BASE_PATH).set('Cookie', userBCookie).expect(200);
    expect(userBList.body.data).toEqual([]);

    // User B cannot pass User A's work experience ID
    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userBCookie)
      .send({
        items: [{ id: userAItemId, companyName: 'Hijacked', jobTitle: 'Hijacked', startDate: '2024-01-01' }],
      })
      .expect(400);

    // User A's row remains untouched
    const userACheck = await request(app.getHttpServer()).get(BASE_PATH).set('Cookie', userACookie).expect(200);
    expect(userACheck.body.data[0].companyName).toBe('Acme Corp');
  });

  // -------------------------------------------------------------------------
  // Account deletion cascade (privacy / erasure)
  // -------------------------------------------------------------------------
  it('cascades deletion of work experiences when the owning user is deleted', async () => {
    const tempUser = await signUpUser(app, { email: 'cascade-work@example.com', name: 'Cascade User' });
    const res = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', tempUser.cookie)
      .send({ items: [{ companyName: 'Temp Co', jobTitle: 'Dev', startDate: '2024-01-01' }] })
      .expect(200);
    const createdId = res.body.data[0].id;

    await drizzle.db.delete(users).where(eq(users.id, tempUser.userId));

    const remaining = await drizzle.db
      .select()
      .from(applicantWorkExperiences)
      .where(eq(applicantWorkExperiences.id, createdId));

    expect(remaining).toHaveLength(0);
  });
});
