import { Injectable } from '@nestjs/common';
import { Page } from '../../../../shared/application/pagination';
import { UseCase } from '../../../../shared/application/use-case';
import { Vehicle } from '../../domain/vehicle';
import { normalizeLicensePlate } from '../../domain/vehicle-identifiers';
import { VehicleRepository } from '../../domain/vehicle.repository';
import { ListVehiclesQuery } from '../queries/list-vehicles.query';

@Injectable()
export class ListVehiclesUseCase implements UseCase<
  ListVehiclesQuery,
  Page<Vehicle>
> {
  constructor(private readonly vehicles: VehicleRepository) {}

  execute(query: ListVehiclesQuery): Promise<Page<Vehicle>> {
    return this.vehicles.search({
      page: query.page,
      limit: query.limit,
      licensePlate: query.licensePlate
        ? normalizeLicensePlate(query.licensePlate) || undefined
        : undefined,
      modelId: query.modelId,
      brandId: query.brandId,
      year: query.year,
    });
  }
}
