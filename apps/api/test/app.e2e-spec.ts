import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestingApp } from './helpers/test-utils';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestingApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect((res) => {
        expect(res.body.data).toBe('Hello World!');
        expect(res.body.meta).toHaveProperty('timestamp');
      });
  });
});
