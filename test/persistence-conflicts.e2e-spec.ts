import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { BusinessRuleError, ConflictError } from '../src/shared/domain/errors';
import { BrandRepository } from '../src/modules/brands/domain/brand.repository';
import { ModelRepository } from '../src/modules/models/domain/model.repository';
import { VehicleRepository } from '../src/modules/vehicles/domain/vehicle.repository';
import { UserEntity } from '../src/modules/users/infra/user.entity';
import { createE2eApplication, loginAsDefaultUser } from './support/e2e-app';
import { randomVehiclePayload } from './support/vehicle-fixtures';

describe('Persistence conflicts (e2e)', () => {
  const uniqueSuffix = Date.now().toString();
  let app: INestApplication;
  let token: string;
  let createdById: number;
  let brandId: number;
  let modelId: number;
  const createdVehicleIds: number[] = [];
  const createdBrandIds: number[] = [];

  const api = () => request(app.getHttpServer());
  const authorized = (req: request.Test) =>
    req.set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    app = await createE2eApplication();
    token = await loginAsDefaultUser(app);
    const owner = await app
      .get(DataSource)
      .getRepository(UserEntity)
      .findOneByOrFail({ nickname: 'aivacol' });
    createdById = owner.id;

    const brands = app.get(BrandRepository);
    const brand = await brands.create({
      name: `ConflictBrand-${uniqueSuffix}`,
      createdById,
    });
    brandId = brand.id;
    createdBrandIds.push(brand.id);
    const model = await app.get(ModelRepository).create({
      name: `ConflictModel-${uniqueSuffix}`,
      brandId,
      createdById,
    });
    modelId = model.id;
  });

  afterAll(async () => {
    for (const id of createdVehicleIds) {
      await app.get(VehicleRepository).remove(id);
    }
    await app.get(ModelRepository).remove(modelId);
    for (const id of createdBrandIds) {
      await app.get(BrandRepository).remove(id);
    }
    await app.close();
  });

  it('answers 409 for exactly one of two simultaneous identical brand requests', async () => {
    const name = `RaceBrand-${uniqueSuffix}`;

    const responses = await Promise.all([
      authorized(api().post('/v1/brands')).send({ name }),
      authorized(api().post('/v1/brands')).send({ name }),
    ]);

    const statuses = responses.map((response) => response.status).sort();
    expect(statuses).toEqual([201, 409]);
    createdBrandIds.push(
      ...responses
        .filter((response) => response.status === 201)
        .map((response) => response.body.id),
    );
  });

  it('answers 409 for exactly one of two simultaneous identical vehicle requests', async () => {
    const payload = randomVehiclePayload(modelId);

    const responses = await Promise.all([
      authorized(api().post('/v1/vehicles')).send(payload),
      authorized(api().post('/v1/vehicles')).send(payload),
    ]);

    const statuses = responses.map((response) => response.status).sort();
    expect(statuses).toEqual([201, 409]);
    createdVehicleIds.push(
      ...responses
        .filter((response) => response.status === 201)
        .map((response) => response.body.id),
    );
  });

  describe('when the use case checks are bypassed', () => {
    it('translates a duplicated brand name into a conflict', async () => {
      const brands = app.get(BrandRepository);
      const name = `Duplicate-${uniqueSuffix}`;
      const first = await brands.create({ name, createdById });
      createdBrandIds.push(first.id);

      await expect(brands.create({ name, createdById })).rejects.toBeInstanceOf(
        ConflictError,
      );
    });

    it('translates a duplicated license plate into a conflict naming the field', async () => {
      const vehicles = app.get(VehicleRepository);
      const payload = randomVehiclePayload(modelId);
      const created = await vehicles.create({ ...payload, createdById });
      createdVehicleIds.push(created.id);

      await expect(
        vehicles.create({
          ...randomVehiclePayload(modelId),
          licensePlate: payload.licensePlate,
          createdById,
        }),
      ).rejects.toThrow('License plate is already registered');
    });

    it('translates removing a brand that has models into a conflict', async () => {
      await expect(app.get(BrandRepository).remove(brandId)).rejects.toThrow(
        'Brand has models and cannot be removed',
      );
    });

    it('translates removing a model that has vehicles into a conflict', async () => {
      const vehicles = app.get(VehicleRepository);
      const created = await vehicles.create({
        ...randomVehiclePayload(modelId),
        createdById,
      });
      createdVehicleIds.push(created.id);

      await expect(app.get(ModelRepository).remove(modelId)).rejects.toThrow(
        'Model has vehicles and cannot be removed',
      );
    });

    it('translates a model for a missing brand into a business rule error', async () => {
      await expect(
        app.get(ModelRepository).create({
          name: `Orphan-${uniqueSuffix}`,
          brandId: 2147483647,
          createdById,
        }),
      ).rejects.toBeInstanceOf(BusinessRuleError);
    });

    it('translates a vehicle for a missing model into a business rule error', async () => {
      await expect(
        app.get(VehicleRepository).create({
          ...randomVehiclePayload(2147483647),
          createdById,
        }),
      ).rejects.toBeInstanceOf(BusinessRuleError);
    });
  });
});
