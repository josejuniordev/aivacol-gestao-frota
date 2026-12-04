import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { createE2eApplication, loginAsDefaultUser } from './support/e2e-app';
import { randomVehiclePayload } from './support/vehicle-fixtures';

describe('Vehicles (e2e)', () => {
  const uniqueSuffix = Date.now().toString();
  let app: INestApplication;
  let token: string;
  let brandId: number;
  let modelId: number;
  let otherModelId: number;
  let vehicleId: number;
  let payload: ReturnType<typeof randomVehiclePayload>;

  const api = () => request(app.getHttpServer());
  const authorized = (req: request.Test) =>
    req.set('Authorization', `Bearer ${token}`);

  const createModel = async (name: string): Promise<number> => {
    const response = await authorized(api().post('/v1/models'))
      .send({ name, brandId })
      .expect(201);
    return response.body.id;
  };

  beforeAll(async () => {
    app = await createE2eApplication();
    token = await loginAsDefaultUser(app);

    const brand = await authorized(api().post('/v1/brands'))
      .send({ name: `VehicleBrand-${uniqueSuffix}` })
      .expect(201);
    brandId = brand.body.id;
    modelId = await createModel(`VehicleModel-${uniqueSuffix}`);
    otherModelId = await createModel(`VehicleModelOther-${uniqueSuffix}`);
    payload = randomVehiclePayload(modelId);
  });

  afterAll(async () => {
    if (vehicleId) {
      await authorized(api().delete(`/v1/vehicles/${vehicleId}`));
    }
    await authorized(api().delete(`/v1/models/${modelId}`));
    await authorized(api().delete(`/v1/models/${otherModelId}`));
    await authorized(api().delete(`/v1/brands/${brandId}`));
    await app.close();
  });

  it('requires authentication', () => {
    return api().get('/v1/vehicles').expect(401);
  });

  it('registers a vehicle with its model and brand', async () => {
    const response = await authorized(api().post('/v1/vehicles'))
      .send({ ...payload, licensePlate: payload.licensePlate.toLowerCase() })
      .expect(201);

    vehicleId = response.body.id;
    expect(response.body).toMatchObject({
      licensePlate: payload.licensePlate,
      chassis: payload.chassis,
      renavam: payload.renavam,
      year: payload.year,
      modelId,
      createdBy: { nickname: 'aivacol' },
      model: { id: modelId, brand: { id: brandId } },
    });
  });

  it.each(['licensePlate', 'chassis', 'renavam'] as const)(
    'rejects a duplicated %s with 409',
    async (field) => {
      const other = randomVehiclePayload(modelId);
      await authorized(api().post('/v1/vehicles'))
        .send({ ...other, [field]: payload[field] })
        .expect(409);
    },
  );

  it('rejects an invalid license plate with 422', () => {
    return authorized(api().post('/v1/vehicles'))
      .send({ ...randomVehiclePayload(modelId), licensePlate: 'INVALID' })
      .expect(422);
  });

  it('rejects an invalid renavam with 422', () => {
    return authorized(api().post('/v1/vehicles'))
      .send({ ...randomVehiclePayload(modelId), renavam: '12345678901' })
      .expect(422);
  });

  it('rejects an unknown model with 422', () => {
    return authorized(api().post('/v1/vehicles'))
      .send(randomVehiclePayload(2147483647))
      .expect(422);
  });

  it('rejects a malformed payload with 400', () => {
    return authorized(api().post('/v1/vehicles'))
      .send({ licensePlate: 'ABC1D23' })
      .expect(400);
  });

  it('gets a vehicle by id', async () => {
    const response = await authorized(
      api().get(`/v1/vehicles/${vehicleId}`),
    ).expect(200);

    expect(response.body.licensePlate).toBe(payload.licensePlate);
  });

  it('returns 404 for an unknown vehicle', () => {
    return authorized(api().get('/v1/vehicles/2147483647')).expect(404);
  });

  it('lists vehicles filtering by plate, model, brand and year', async () => {
    const response = await authorized(
      api().get('/v1/vehicles').query({
        licensePlate: payload.licensePlate.toLowerCase(),
        modelId,
        brandId,
        year: payload.year,
      }),
    ).expect(200);

    expect(response.body.total).toBe(1);
    expect(response.body.items[0].id).toBe(vehicleId);
  });

  it('updates a vehicle keeping its own identifiers', async () => {
    const response = await authorized(api().put(`/v1/vehicles/${vehicleId}`))
      .send({ ...payload, year: 2023, modelId: otherModelId })
      .expect(200);

    expect(response.body).toMatchObject({ year: 2023, modelId: otherModelId });
  });

  describe('cache', () => {
    const readYear = async (): Promise<number> => {
      const response = await authorized(
        api().get(`/v1/vehicles/${vehicleId}`),
      ).expect(200);
      return response.body.year;
    };
    const changeYearDirectlyInDatabase = (year: number) =>
      app
        .get(DataSource)
        .query('UPDATE vehicles SET year = @0 WHERE id = @1', [
          year,
          vehicleId,
        ]);

    it('serves repeated reads from the cache', async () => {
      const cachedYear = await readYear();
      await changeYearDirectlyInDatabase(cachedYear + 1);

      await expect(readYear()).resolves.toBe(cachedYear);
    });

    it('invalidates the cache when the vehicle is updated', async () => {
      const response = await authorized(api().put(`/v1/vehicles/${vehicleId}`))
        .send({ ...payload, year: 2021, modelId: otherModelId })
        .expect(200);

      expect(response.body.year).toBe(2021);
      await expect(readYear()).resolves.toBe(2021);
    });

    it('invalidates the cached list when a vehicle is created and removed', async () => {
      const listTotal = async (): Promise<number> => {
        const response = await authorized(
          api().get('/v1/vehicles').query({ modelId: otherModelId }),
        ).expect(200);
        return response.body.total;
      };
      const before = await listTotal();
      await listTotal();

      const created = await authorized(api().post('/v1/vehicles'))
        .send(randomVehiclePayload(otherModelId))
        .expect(201);
      await expect(listTotal()).resolves.toBe(before + 1);

      await authorized(api().delete(`/v1/vehicles/${created.body.id}`)).expect(
        204,
      );
      await expect(listTotal()).resolves.toBe(before);
    });
  });

  it('returns 404 when updating an unknown vehicle', () => {
    return authorized(api().put('/v1/vehicles/2147483647'))
      .send(randomVehiclePayload(modelId))
      .expect(404);
  });

  it('blocks removing a model that has vehicles with 409', () => {
    return authorized(api().delete(`/v1/models/${otherModelId}`)).expect(409);
  });

  it('deletes a vehicle', async () => {
    await authorized(api().delete(`/v1/vehicles/${vehicleId}`)).expect(204);
    await authorized(api().get(`/v1/vehicles/${vehicleId}`)).expect(404);
    vehicleId = 0;
  });
});
