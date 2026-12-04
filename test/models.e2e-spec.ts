import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createE2eApplication, loginAsDefaultUser } from './support/e2e-app';

describe('Models (e2e)', () => {
  const uniqueSuffix = Date.now().toString();
  const brandName = `Brand-${uniqueSuffix}`;
  const modelName = `Model-${uniqueSuffix}`;
  let app: INestApplication;
  let token: string;
  let brandId: number;
  let otherBrandId: number;
  let modelId: number;

  const api = () => request(app.getHttpServer());
  const authorized = (req: request.Test) =>
    req.set('Authorization', `Bearer ${token}`);

  const createBrand = async (name: string): Promise<number> => {
    const response = await authorized(api().post('/v1/brands'))
      .send({ name })
      .expect(201);
    return response.body.id;
  };

  beforeAll(async () => {
    app = await createE2eApplication();
    token = await loginAsDefaultUser(app);
    brandId = await createBrand(brandName);
    otherBrandId = await createBrand(`${brandName}-other`);
  });

  afterAll(async () => {
    if (modelId) {
      await authorized(api().delete(`/v1/models/${modelId}`));
    }
    await authorized(api().delete(`/v1/brands/${brandId}`));
    await authorized(api().delete(`/v1/brands/${otherBrandId}`));
    await app.close();
  });

  it('requires authentication', () => {
    return api().get('/v1/models').expect(401);
  });

  it('creates a model linked to its brand', async () => {
    const response = await authorized(api().post('/v1/models'))
      .send({ name: modelName, brandId })
      .expect(201);

    modelId = response.body.id;
    expect(response.body).toMatchObject({
      name: modelName,
      brandId,
      brand: { id: brandId, name: brandName },
      createdBy: { nickname: 'aivacol' },
    });
  });

  it('rejects a model for a brand that does not exist with 422', () => {
    return authorized(api().post('/v1/models'))
      .send({ name: 'Orphan', brandId: 2147483647 })
      .expect(422);
  });

  it('rejects a duplicated name in the same brand with 409', () => {
    return authorized(api().post('/v1/models'))
      .send({ name: modelName, brandId })
      .expect(409);
  });

  it('rejects an invalid payload with 400', () => {
    return authorized(api().post('/v1/models'))
      .send({ name: modelName })
      .expect(400);
  });

  it('gets a model by id', async () => {
    const response = await authorized(
      api().get(`/v1/models/${modelId}`),
    ).expect(200);

    expect(response.body.name).toBe(modelName);
  });

  it('returns 404 for an unknown model', () => {
    return authorized(api().get('/v1/models/2147483647')).expect(404);
  });

  it('lists models filtering by brand and name', async () => {
    const response = await authorized(
      api().get('/v1/models').query({ brandId, name: uniqueSuffix }),
    ).expect(200);

    expect(response.body.total).toBe(1);
    expect(response.body.items[0].id).toBe(modelId);
  });

  it('moves a model to another brand on update', async () => {
    const response = await authorized(api().put(`/v1/models/${modelId}`))
      .send({ name: modelName, brandId: otherBrandId })
      .expect(200);

    expect(response.body.brand.id).toBe(otherBrandId);
  });

  it('blocks removing a brand that has models with 409', async () => {
    await authorized(api().delete(`/v1/brands/${otherBrandId}`)).expect(409);
  });

  it('deletes a model', async () => {
    await authorized(api().delete(`/v1/models/${modelId}`)).expect(204);
    await authorized(api().get(`/v1/models/${modelId}`)).expect(404);
    modelId = 0;
  });
});
