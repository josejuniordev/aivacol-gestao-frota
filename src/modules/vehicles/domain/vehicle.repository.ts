import { Page, PageRequest } from '../../../shared/application/pagination';
import { Vehicle } from './vehicle';

export interface VehicleSearchCriteria extends PageRequest {
  licensePlate?: string;
  modelId?: number;
  brandId?: number;
  year?: number;
}

export interface VehicleData {
  licensePlate: string;
  chassis: string;
  renavam: string;
  year: number;
  modelId: number;
}

export abstract class VehicleRepository {
  abstract findById(id: number): Promise<Vehicle | null>;
  abstract findByLicensePlate(licensePlate: string): Promise<Vehicle | null>;
  abstract findByChassis(chassis: string): Promise<Vehicle | null>;
  abstract findByRenavam(renavam: string): Promise<Vehicle | null>;
  abstract search(criteria: VehicleSearchCriteria): Promise<Page<Vehicle>>;
  abstract create(
    data: VehicleData & { createdById: number },
  ): Promise<Vehicle>;
  abstract update(id: number, data: VehicleData): Promise<Vehicle>;
  abstract remove(id: number): Promise<void>;
}
