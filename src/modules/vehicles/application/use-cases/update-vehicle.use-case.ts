import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { NotFoundError } from '../../../../shared/domain/errors';
import { Vehicle } from '../../domain/vehicle';
import { VehicleRepository } from '../../domain/vehicle.repository';
import { UpdateVehicleCommand } from '../commands/update-vehicle.command';
import { VehicleDataValidator } from '../vehicle-data-validator';

@Injectable()
export class UpdateVehicleUseCase implements UseCase<
  UpdateVehicleCommand,
  Vehicle
> {
  constructor(
    private readonly vehicles: VehicleRepository,
    private readonly validator: VehicleDataValidator,
  ) {}

  async execute(command: UpdateVehicleCommand): Promise<Vehicle> {
    if (!(await this.vehicles.findById(command.id))) {
      throw new NotFoundError('Vehicle', command.id);
    }

    const data = await this.validator.prepare(
      {
        licensePlate: command.licensePlate,
        chassis: command.chassis,
        renavam: command.renavam,
        year: command.year,
        modelId: command.modelId,
      },
      command.id,
    );

    return this.vehicles.update(command.id, data);
  }
}
