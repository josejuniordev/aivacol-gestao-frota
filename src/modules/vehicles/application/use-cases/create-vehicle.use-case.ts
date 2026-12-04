import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { Vehicle } from '../../domain/vehicle';
import { VehicleRepository } from '../../domain/vehicle.repository';
import { CreateVehicleCommand } from '../commands/create-vehicle.command';
import { VehicleDataValidator } from '../vehicle-data-validator';

@Injectable()
export class CreateVehicleUseCase implements UseCase<
  CreateVehicleCommand,
  Vehicle
> {
  constructor(
    private readonly vehicles: VehicleRepository,
    private readonly validator: VehicleDataValidator,
  ) {}

  async execute(command: CreateVehicleCommand): Promise<Vehicle> {
    const data = await this.validator.prepare({
      licensePlate: command.licensePlate,
      chassis: command.chassis,
      renavam: command.renavam,
      year: command.year,
      modelId: command.modelId,
    });

    return this.vehicles.create({ ...data, createdById: command.createdById });
  }
}
