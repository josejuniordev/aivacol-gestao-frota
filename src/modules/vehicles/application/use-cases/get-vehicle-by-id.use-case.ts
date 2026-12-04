import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { NotFoundError } from '../../../../shared/domain/errors';
import { Vehicle } from '../../domain/vehicle';
import { VehicleRepository } from '../../domain/vehicle.repository';
import { GetVehicleByIdQuery } from '../queries/get-vehicle-by-id.query';

@Injectable()
export class GetVehicleByIdUseCase implements UseCase<
  GetVehicleByIdQuery,
  Vehicle
> {
  constructor(private readonly vehicles: VehicleRepository) {}

  async execute(query: GetVehicleByIdQuery): Promise<Vehicle> {
    const vehicle = await this.vehicles.findById(query.id);
    if (!vehicle) {
      throw new NotFoundError('Vehicle', query.id);
    }
    return vehicle;
  }
}
