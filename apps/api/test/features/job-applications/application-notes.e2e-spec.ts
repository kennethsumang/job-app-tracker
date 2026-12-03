import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DrizzleService } from '../../../src/db/drizzle.service';
import { cleanDatabase, createTestingApp, signUpUser } from '../../helpers/test-utils';

describe('Application notes — /applications/:id/notes', () => {
  let app: INestApplication;
  let drizzle: DrizzleService;
  let cookie: string;

  beforeAll(async () => {
    app = await createTestingApp();
    drizzle = app.get(DrizzleService);
    await cleanDatabase(drizzle);

    const user = await signUpUser(app, { email: 'notes@example.com', name: 'Notes Tester' });
    cookie = user.cookie;
  });

  afterAll(async () => {
    await app.close();
  });

  /** Creates a fresh application owned by the signed-in user. */
  async function createApplication(): Promise<string> {
    const res = await request(app.getHttpServer())
      .post('/applications')
      .set('Cookie', cookie)
      .send({ companyName: 'Notes Co', positionTitle: 'Engineer' })
      .expect(201);

    return res.body.data.id;
  }

  /** Creates a note under the given application and returns the created row. */
  async function createNote(applicationId: string, content: string) {
    const res = await request(app.getHttpServer())
      .post(`/applications/${applicationId}/notes`)
      .set('Cookie', cookie)
      .send({ content })
      .expect(201);

    return res.body.data;
  }

  // -------------------------------------------------------------------------
  // Happy path
  // -------------------------------------------------------------------------
  it('returns an empty list for a new application', async () => {
    const applicationId = await createApplication();

    const res = await request(app.getHttpServer())
      .get(`/applications/${applicationId}/notes`)
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body.data).toEqual([]);
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('creates a note and returns 201 with the new record', async () => {
    const applicationId = await createApplication();

    const res = await request(app.getHttpServer())
      .post(`/applications/${applicationId}/notes`)
      .set('Cookie', cookie)
      .send({ content: 'Follow up with the recruiter' })
      .expect(201);

    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.applicationId).toBe(applicationId);
    expect(res.body.data.content).toBe('Follow up with the recruiter');
    expect(res.body.data).toHaveProperty('createdAt');
    expect(res.body.data).toHaveProperty('updatedAt');
    expect(res.body.meta).toHaveProperty('timestamp');
  });

  it('lists notes newest first', async () => {
    const applicationId = await createApplication();

    const first = await createNote(applicationId, 'First note');
    await new Promise((resolve) => setTimeout(resolve, 10));
    const second = await createNote(applicationId, 'Second note');
    await new Promise((resolve) => setTimeout(resolve, 10));
    const third = await createNote(applicationId, 'Third note');

    const res = await request(app.getHttpServer())
      .get(`/applications/${applicationId}/notes`)
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body.data.map((note: { id: string }) => note.id)).toEqual([third.id, second.id, first.id]);

    const timestamps = res.body.data.map((note: { createdAt: string }) => Date.parse(note.createdAt));
    expect(timestamps).toEqual([...timestamps].sort((left, right) => right - left));
  });

  it('updates a note', async () => {
    const applicationId = await createApplication();
    const note = await createNote(applicationId, 'Original content');

    const res = await request(app.getHttpServer())
      .patch(`/applications/${applicationId}/notes/${note.id}`)
      .set('Cookie', cookie)
      .send({ content: 'Updated content' })
      .expect(200);

    expect(res.body.data.id).toBe(note.id);
    expect(res.body.data.content).toBe('Updated content');
  });

  it('hard-deletes a note and removes it from the list', async () => {
    const applicationId = await createApplication();
    const note = await createNote(applicationId, 'Delete me');

    const deleteRes = await request(app.getHttpServer())
      .delete(`/applications/${applicationId}/notes/${note.id}`)
      .set('Cookie', cookie)
      .expect(204);

    expect(deleteRes.body).toEqual({});

    const listRes = await request(app.getHttpServer())
      .get(`/applications/${applicationId}/notes`)
      .set('Cookie', cookie)
      .expect(200);

    expect(listRes.body.data).toEqual([]);
  });

  // -------------------------------------------------------------------------
  // Authorization
  // -------------------------------------------------------------------------
  it('returns 401 when no session cookie is provided', async () => {
    const applicationId = await createApplication();

    await request(app.getHttpServer()).get(`/applications/${applicationId}/notes`).expect(401);
    await request(app.getHttpServer())
      .post(`/applications/${applicationId}/notes`)
      .send({ content: 'No auth' })
      .expect(401);
  });

  it('returns 401 with an invalid session cookie', async () => {
    const applicationId = await createApplication();

    await request(app.getHttpServer())
      .get(`/applications/${applicationId}/notes`)
      .set('Cookie', 'better-auth.session_token=invalid-token-here')
      .expect(401);
  });

  // -------------------------------------------------------------------------
  // Ownership — user isolation
  // -------------------------------------------------------------------------
  it("returns 404 when creating a note on another user's application", async () => {
    const applicationId = await createApplication();
    const otherUser = await signUpUser(app, {
      email: 'notes-other@example.com',
      name: 'Other User',
    });

    await request(app.getHttpServer())
      .post(`/applications/${applicationId}/notes`)
      .set('Cookie', otherUser.cookie)
      .send({ content: 'Not mine' })
      .expect(404);
  });

  it("returns an empty list for another user's application", async () => {
    const applicationId = await createApplication();
    await createNote(applicationId, 'Private note');
    const otherUser = await signUpUser(app, {
      email: 'notes-reader@example.com',
      name: 'Reader User',
    });

    const res = await request(app.getHttpServer())
      .get(`/applications/${applicationId}/notes`)
      .set('Cookie', otherUser.cookie)
      .expect(200);

    expect(res.body.data).toEqual([]);
  });

  // -------------------------------------------------------------------------
  // Validation
  // -------------------------------------------------------------------------
  it('returns 400 when content is missing', async () => {
    const applicationId = await createApplication();

    await request(app.getHttpServer())
      .post(`/applications/${applicationId}/notes`)
      .set('Cookie', cookie)
      .send({})
      .expect(400);
  });

  it('returns 400 when content is an empty string', async () => {
    const applicationId = await createApplication();

    await request(app.getHttpServer())
      .post(`/applications/${applicationId}/notes`)
      .set('Cookie', cookie)
      .send({ content: '' })
      .expect(400);
  });

  it('returns 400 when an unknown field is sent', async () => {
    const applicationId = await createApplication();

    await request(app.getHttpServer())
      .post(`/applications/${applicationId}/notes`)
      .set('Cookie', cookie)
      .send({ content: 'Valid', unexpected: true })
      .expect(400);
  });

  // -------------------------------------------------------------------------
  // Not found
  // -------------------------------------------------------------------------
  it('returns 404 when updating a non-existent note', async () => {
    const applicationId = await createApplication();

    await request(app.getHttpServer())
      .patch(`/applications/${applicationId}/notes/nonexistent-note`)
      .set('Cookie', cookie)
      .send({ content: 'Nope' })
      .expect(404);
  });

  it('returns 404 when deleting a non-existent note', async () => {
    const applicationId = await createApplication();

    await request(app.getHttpServer())
      .delete(`/applications/${applicationId}/notes/nonexistent-note`)
      .set('Cookie', cookie)
      .expect(404);
  });
});
