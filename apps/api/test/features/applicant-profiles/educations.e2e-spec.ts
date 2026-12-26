import { INestApplication } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { applicantEducations, users } from '../../../src/db/schema';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

const BASE_PATH = '/applicant-profiles/me/educations';

describe('Applicant educations — GET & PUT /applicant-profiles/me/educations', () => {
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
    const userA = await signUpUser(app, { email: 'edu-a@example.com', name: 'User A' });
    const userB = await signUpUser(app, { email: 'edu-b@example.com', name: 'User B' });
    userACookie = userA.cookie;
    userBCookie = userB.cookie;
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 401 when unauthenticated', async () => {
    await request(app.getHttpServer()).get(BASE_PATH).expect(401);
    await request(app.getHttpServer()).put(BASE_PATH).send({ items: [] }).expect(401);
  });

  it('returns an empty list for a new user', async () => {
    const res = await request(app.getHttpServer()).get(BASE_PATH).set('Cookie', userACookie).expect(200);

    expect(res.body.data).toEqual([]);
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('atomically creates, updates (preserving ID), clears fields, deletes omitted items, and clears all', async () => {
    // 1. Create two educations
    const createRes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [
          {
            institution: 'University of the Philippines',
            program: 'B.S. in Computer Science',
            location: 'Quezon City, Philippines',
            startDate: '2018-08-01',
            endDate: '2022-06-01',
            isCurrent: false,
            achievements: 'Magna Cum Laude',
            highlights: ['Thesis on distributed systems'],
            metadata: { thesisAdvisor: 'Dr. Santos' },
          },
          {
            institution: 'Science High School',
            program: 'STEM',
            endDate: '2018-04-01',
          },
        ],
      })
      .expect(200);

    expect(createRes.body.data).toHaveLength(2);
    const [first, second] = createRes.body.data;
    expect(first).toHaveProperty('id');
    expect(first).not.toHaveProperty('profileId');
    expect(first.program).toBe('B.S. in Computer Science');
    expect(first.achievements).toBe('Magna Cum Laude');
    expect(second.startDate).toBeNull();

    // 2. Update first (preserving ID), omit second, add third
    const syncRes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [
          {
            id: first.id,
            institution: 'University of the Philippines',
            program: 'M.S. in Computer Science',
            startDate: '2023-08-01',
            isCurrent: true,
            achievements: '   ',
          },
          {
            institution: 'Online Academy',
            program: 'Cloud Architecture Certificate',
          },
        ],
      })
      .expect(200);

    expect(syncRes.body.data).toHaveLength(2);
    expect(syncRes.body.data[0].id).toBe(first.id);
    expect(syncRes.body.data[0].program).toBe('M.S. in Computer Science');
    expect(syncRes.body.data[0].isCurrent).toBe(true);
    expect(syncRes.body.data[0].endDate).toBeNull();
    expect(syncRes.body.data[0].achievements).toBeNull();
    expect(syncRes.body.data[1].id).not.toBe(second.id);

    // 3. Clear all
    const clearRes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [] })
      .expect(200);
    expect(clearRes.body.data).toEqual([]);
  });

  it('rejects invalid dates, date ranges, and non-whitelisted fields with 400', async () => {
    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [{ institution: 'Uni', startDate: '2026-02-30' }] })
      .expect(400);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [{ institution: 'Uni', startDate: '2024-01-01', endDate: '2023-01-01' }] })
      .expect(400);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [{ institution: 'Uni', startDate: '2023-01-01', endDate: '2026-01-01', isCurrent: true }] })
      .expect(400);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [{ institution: 'Uni', profileId: 'spoofed' }] })
      .expect(400);
  });

  it('prevents another user from reading or spoofing education IDs (IDOR / BOLA protection)', async () => {
    const userARes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [{ institution: 'UP Diliman', program: 'B.S. CS' }] })
      .expect(200);
    const userAItemId = userARes.body.data[0].id;

    const userBList = await request(app.getHttpServer()).get(BASE_PATH).set('Cookie', userBCookie).expect(200);
    expect(userBList.body.data).toEqual([]);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userBCookie)
      .send({ items: [{ id: userAItemId, institution: 'Hijacked' }] })
      .expect(400);

    const userACheck = await request(app.getHttpServer()).get(BASE_PATH).set('Cookie', userACookie).expect(200);
    expect(userACheck.body.data[0].institution).toBe('UP Diliman');
  });

  it('cascades deletion of educations when the owning user is deleted', async () => {
    const tempUser = await signUpUser(app, { email: 'cascade-edu@example.com', name: 'Cascade User' });
    const res = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', tempUser.cookie)
      .send({ items: [{ institution: 'Temp University' }] })
      .expect(200);
    const createdId = res.body.data[0].id;

    await drizzle.db.delete(users).where(eq(users.id, tempUser.userId));

    const remaining = await drizzle.db.select().from(applicantEducations).where(eq(applicantEducations.id, createdId));

    expect(remaining).toHaveLength(0);
  });
});
