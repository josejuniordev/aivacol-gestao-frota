import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createE2eApplication, loginAsDefaultUser } from './support/e2e-app';

describe('Brands (e2e)', () => {
  const uniqueSuffix = Date.now().toString();
  const brandName = `Brand-${uniqueSuffix}`;
  let app: INestApplication;
  let token: string;
  let createdId: number;

  const api = () => request(app.getHttpServer());
  const authorized = (req: request.Test) =>
    req.set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    app = await createE2eApplication();
    token = await loginAsDefaultUser(app);
  });

  afterAll(async () => {
    if (createdId) {
      await authorized(api().delete(`/v1/brands/${createdId}`));
    }
    await app.close();
  });

  it('requires authentication', () => {
    return api().get('/v1/brands').expect(401);
  });

  it('creates a brand recording the responsible user', async () => {
    const response = await authorized(api().post('/v1/brands'))
      .send({ name: brandName })
      .expect(201);

    createdId = response.body.id;
    expect(response.body).toMatchObject({
      name: brandName,
      createdBy: { nickname: 'aivacol' },
    });
    expect(response.body.createdAt).toBeDefined();
    expect(response.body.updatedAt).toBeDefined();
  });

  it('rejects a duplicated name with 409', () => {
    return authorized(api().post('/v1/brands'))
      .send({ name: brandName })
      .expect(409);
  });

  it('rejects an invalid payload with 400', () => {
    return authorized(api().post('/v1/brands')).send({ name: '' }).expect(400);
  });

  it('rejects unknown properties with 400', () => {
    return authorized(api().post('/v1/brands'))
      .send({ name: 'x', extra: true })
      .expect(400);
  });

  it('gets a brand by id', async () => {
    const response = await authorized(
      api().get(`/v1/brands/${createdId}`),
    ).expect(200);

    expect(response.body.name).toBe(brandName);
  });

  it('returns 404 for an unknown brand', () => {
    return authorized(api().get('/v1/brands/2147483647')).expect(404);
  });

  it('returns 400 for a non numeric id', () => {
    return authorized(api().get('/v1/brands/abc')).expect(400);
  });

  it('lists brands filtering by name with pagination', async () => {
    const response = await authorized(
      api().get('/v1/brands').query({ name: uniqueSuffix, page: 1, limit: 5 }),
    ).expect(200);

    expect(response.body).toMatchObject({ total: 1, page: 1, limit: 5 });
    expect(response.body.items[0].name).toBe(brandName);
  });

  it('rejects an out of range limit with 400', () => {
    return authorized(api().get('/v1/brands').query({ limit: 1000 })).expect(
      400,
    );
  });

  it('updates a brand', async () => {
    const renamed = `${brandName}-renamed`;
    const response = await authorized(api().put(`/v1/brands/${createdId}`))
      .send({ name: renamed })
      .expect(200);

    expect(response.body.name).toBe(renamed);
  });

  it('returns 404 when updating an unknown brand', () => {
    return authorized(api().put('/v1/brands/2147483647'))
      .send({ name: 'Nobody' })
      .expect(404);
  });

  it('deletes a brand', async () => {
    await authorized(api().delete(`/v1/brands/${createdId}`)).expect(204);
    await authorized(api().get(`/v1/brands/${createdId}`)).expect(404);
    createdId = 0;
  });
});
