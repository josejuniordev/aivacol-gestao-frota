import { readFileSync } from 'fs';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { BrandEntity } from '../../modules/brands/infra/brand.entity';
import { ModelEntity } from '../../modules/models/infra/model.entity';
import {
  isValidChassis,
  isValidLicensePlate,
  isValidRenavam,
  isValidVehicleYear,
  normalizeChassis,
  normalizeLicensePlate,
  normalizeRenavam,
} from '../../modules/vehicles/domain/vehicle-identifiers';
import { UserEntity } from '../../modules/users/infra/user.entity';
import { VehicleEntity } from '../../modules/vehicles/infra/vehicle.entity';
import { DEFAULT_USER } from './users.seed';

export interface SeedVehicle {
  licensePlate: string;
  chassis: string;
  renavam: string;
  year: number;
  brand: string;
  model: string;
}

export const DEFAULT_VEHICLES_FILE = join(process.cwd(), 'seed_vehicles.json');

export function loadSeedVehicles(
  filePath = DEFAULT_VEHICLES_FILE,
): SeedVehicle[] {
  const vehicles: SeedVehicle[] = JSON.parse(readFileSync(filePath, 'utf-8'));
  vehicles.forEach(assertValidSeedVehicle);
  return vehicles;
}

function assertValidSeedVehicle(vehicle: SeedVehicle): void {
  const valid =
    isValidLicensePlate(normalizeLicensePlate(vehicle.licensePlate)) &&
    isValidChassis(normalizeChassis(vehicle.chassis)) &&
    isValidRenavam(normalizeRenavam(vehicle.renavam)) &&
    isValidVehicleYear(vehicle.year) &&
    Boolean(vehicle.brand?.trim()) &&
    Boolean(vehicle.model?.trim());

  if (!valid) {
    throw new Error(`Invalid vehicle in seed file: ${JSON.stringify(vehicle)}`);
  }
}

export async function seedVehicles(
  dataSource: DataSource,
  vehicles: SeedVehicle[] = loadSeedVehicles(),
): Promise<number> {
  let inserted = 0;

  await dataSource.transaction(async (manager) => {
    const owner = await manager.getRepository(UserEntity).findOneByOrFail({
      nickname: DEFAULT_USER.nickname,
    });
    const createdById = owner.id;
    const brands = manager.getRepository(BrandEntity);
    const models = manager.getRepository(ModelEntity);
    const vehicleRepository = manager.getRepository(VehicleEntity);

    for (const item of vehicles) {
      const licensePlate = normalizeLicensePlate(item.licensePlate);
      if (await vehicleRepository.existsBy({ licensePlate })) {
        continue;
      }

      const brandName = item.brand.trim();
      const brand =
        (await brands.findOneBy({ name: brandName })) ??
        (await brands.save(brands.create({ name: brandName, createdById })));

      const modelName = item.model.trim();
      const model =
        (await models.findOneBy({ name: modelName, brandId: brand.id })) ??
        (await models.save(
          models.create({ name: modelName, brandId: brand.id, createdById }),
        ));

      await vehicleRepository.save(
        vehicleRepository.create({
          licensePlate,
          chassis: normalizeChassis(item.chassis),
          renavam: normalizeRenavam(item.renavam),
          year: item.year,
          modelId: model.id,
          createdById,
        }),
      );
      inserted++;
    }
  });

  return inserted;
}
