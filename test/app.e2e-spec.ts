import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createE2eApplication } from './support/e2e-app';

describe('Health (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createE2eApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('serves the business routes only under the version prefix', async () => {
    await request(app.getHttpServer()).get('/brands').expect(404);
    await request(app.getHttpServer()).get('/v1/brands').expect(401);
    await request(app.getHttpServer()).get('/v2/brands').expect(404);
  });
});
