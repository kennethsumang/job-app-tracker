import { INestApplication } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { applicantCredentials, users } from '../../../src/db/schema';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

const BASE_PATH = '/applicant-profiles/me/credentials';

describe('Applicant credentials — GET & PUT /applicant-profiles/me/credentials', () => {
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
    const userA = await signUpUser(app, { email: 'cred-a@example.com', name: 'User A' });
    const userB = await signUpUser(app, { email: 'cred-b@example.com', name: 'User B' });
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

  it('atomically creates, updates (preserving ID), clears optional fields, deletes omitted items, and clears all', async () => {
    const createRes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [
          {
            type: 'CERTIFICATION',
            name: 'AWS Solutions Architect',
            issuingOrganization: 'Amazon Web Services',
            credentialId: 'AWS-SAA-123',
            credentialUrl: 'https://www.credly.com/badges/example',
            issuedAt: '2024-03-15',
            expiresAt: '2027-03-15',
            doesNotExpire: false,
            metadata: { tier: 'Associate' },
          },
          {
            type: 'LICENSE',
            name: 'Professional Engineer',
            issuingOrganization: 'PRC',
            doesNotExpire: true,
          },
        ],
      })
      .expect(200);

    expect(createRes.body.data).toHaveLength(2);
    const [first, second] = createRes.body.data;
    expect(first).toHaveProperty('id');
    expect(first).not.toHaveProperty('profileId');
    expect(first.type).toBe('CERTIFICATION');
    expect(second.type).toBe('LICENSE');

    const syncRes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [
          {
            id: first.id,
            type: 'CERTIFICATION',
            name: 'AWS Solutions Architect – Professional',
            issuingOrganization: 'Amazon Web Services',
            credentialId: '   ',
            credentialUrl: '',
            issuedAt: '2025-01-01',
            doesNotExpire: true,
          },
          {
            type: 'CERTIFICATION',
            name: 'CKAD',
            issuingOrganization: 'CNCF',
          },
        ],
      })
      .expect(200);

    expect(syncRes.body.data).toHaveLength(2);
    expect(syncRes.body.data[0].id).toBe(first.id);
    expect(syncRes.body.data[0].name).toBe('AWS Solutions Architect – Professional');
    expect(syncRes.body.data[0].credentialId).toBeNull();
    expect(syncRes.body.data[0].credentialUrl).toBeNull();
    expect(syncRes.body.data[0].expiresAt).toBeNull();
    expect(syncRes.body.data[1].id).not.toBe(second.id);

    const clearRes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [] })
      .expect(200);
    expect(clearRes.body.data).toEqual([]);
  });

  it('rejects unsafe URLs, invalid date ranges, and non-whitelisted fields with 400', async () => {
    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [
          {
            type: 'CERTIFICATION',
            name: 'XSS Cert',
            issuingOrganization: 'Org',
            credentialUrl: 'javascript:alert(1)',
          },
        ],
      })
      .expect(400);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [
          {
            type: 'CERTIFICATION',
            name: 'Bad Dates',
            issuingOrganization: 'Org',
            issuedAt: '2025-01-01',
            expiresAt: '2024-01-01',
          },
        ],
      })
      .expect(400);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [
          {
            type: 'LICENSE',
            name: 'Conflicting Expiry',
            issuingOrganization: 'Org',
            expiresAt: '2028-01-01',
            doesNotExpire: true,
          },
        ],
      })
      .expect(400);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({
        items: [{ type: 'CERTIFICATION', name: 'Cert', issuingOrganization: 'Org', profileId: 'spoofed' }],
      })
      .expect(400);
  });

  it('prevents another user from reading or spoofing credential IDs (IDOR / BOLA protection)', async () => {
    const userARes = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userACookie)
      .send({ items: [{ type: 'CERTIFICATION', name: 'AWS SAA', issuingOrganization: 'AWS' }] })
      .expect(200);
    const userAItemId = userARes.body.data[0].id;

    const userBList = await request(app.getHttpServer()).get(BASE_PATH).set('Cookie', userBCookie).expect(200);
    expect(userBList.body.data).toEqual([]);

    await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', userBCookie)
      .send({ items: [{ id: userAItemId, type: 'CERTIFICATION', name: 'Hijacked', issuingOrganization: 'Evil' }] })
      .expect(400);

    const userACheck = await request(app.getHttpServer()).get(BASE_PATH).set('Cookie', userACookie).expect(200);
    expect(userACheck.body.data[0].name).toBe('AWS SAA');
  });

  it('cascades deletion of credentials when the owning user is deleted', async () => {
    const tempUser = await signUpUser(app, { email: 'cascade-cred@example.com', name: 'Cascade User' });
    const res = await request(app.getHttpServer())
      .put(BASE_PATH)
      .set('Cookie', tempUser.cookie)
      .send({ items: [{ type: 'LICENSE', name: 'Temp License', issuingOrganization: 'Board' }] })
      .expect(200);
    const createdId = res.body.data[0].id;

    await drizzle.db.delete(users).where(eq(users.id, tempUser.userId));

    const remaining = await drizzle.db
      .select()
      .from(applicantCredentials)
      .where(eq(applicantCredentials.id, createdId));

    expect(remaining).toHaveLength(0);
  });
});
