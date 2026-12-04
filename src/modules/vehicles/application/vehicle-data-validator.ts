import { Injectable } from '@nestjs/common';
import {
  BusinessRuleError,
  ConflictError,
} from '../../../shared/domain/errors';
import { ModelRepository } from '../../models/domain/model.repository';
import {
  isValidChassis,
  isValidLicensePlate,
  isValidRenavam,
  isValidVehicleYear,
  normalizeChassis,
  normalizeLicensePlate,
  normalizeRenavam,
} from '../domain/vehicle-identifiers';
import { VehicleData, VehicleRepository } from '../domain/vehicle.repository';

@Injectable()
export class VehicleDataValidator {
  constructor(
    private readonly vehicles: VehicleRepository,
    private readonly models: ModelRepository,
  ) {}

  async prepare(
    raw: VehicleData,
    currentVehicleId?: number,
  ): Promise<VehicleData> {
    const data: VehicleData = {
      licensePlate: normalizeLicensePlate(raw.licensePlate),
      chassis: normalizeChassis(raw.chassis),
      renavam: normalizeRenavam(raw.renavam),
      year: raw.year,
      modelId: raw.modelId,
    };

    this.assertFormats(data);
    await this.assertModelExists(data.modelId);
    await this.assertUnique(data, currentVehicleId);

    return data;
  }

  private assertFormats(data: VehicleData): void {
    if (!isValidLicensePlate(data.licensePlate)) {
      throw new BusinessRuleError(
        `License plate '${data.licensePlate}' is invalid`,
      );
    }
    if (!isValidChassis(data.chassis)) {
      throw new BusinessRuleError(`Chassis '${data.chassis}' is invalid`);
    }
    if (!isValidRenavam(data.renavam)) {
      throw new BusinessRuleError(`Renavam '${data.renavam}' is invalid`);
    }
    if (!isValidVehicleYear(data.year)) {
      throw new BusinessRuleError(`Year '${data.year}' is invalid`);
    }
  }

  private async assertModelExists(modelId: number): Promise<void> {
    if (!(await this.models.findById(modelId))) {
      throw new BusinessRuleError(`Model '${modelId}' does not exist`);
    }
  }

  private async assertUnique(
    data: VehicleData,
    currentVehicleId?: number,
  ): Promise<void> {
    const [byPlate, byChassis, byRenavam] = await Promise.all([
      this.vehicles.findByLicensePlate(data.licensePlate),
      this.vehicles.findByChassis(data.chassis),
      this.vehicles.findByRenavam(data.renavam),
    ]);

    const isOtherVehicle = (found: { id: number } | null): boolean =>
      found !== null && found.id !== currentVehicleId;

    if (isOtherVehicle(byPlate)) {
      throw new ConflictError(
        `License plate '${data.licensePlate}' is already registered`,
      );
    }
    if (isOtherVehicle(byChassis)) {
      throw new ConflictError(
        `Chassis '${data.chassis}' is already registered`,
      );
    }
    if (isOtherVehicle(byRenavam)) {
      throw new ConflictError(
        `Renavam '${data.renavam}' is already registered`,
      );
    }
  }
}
