import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { NotFoundError } from '../../../../shared/domain/errors';
import { VehicleRepository } from '../../domain/vehicle.repository';
import { DeleteVehicleCommand } from '../commands/delete-vehicle.command';

@Injectable()
export class DeleteVehicleUseCase implements UseCase<
  DeleteVehicleCommand,
  void
> {
  constructor(private readonly vehicles: VehicleRepository) {}

  async execute(command: DeleteVehicleCommand): Promise<void> {
    if (!(await this.vehicles.findById(command.id))) {
      throw new NotFoundError('Vehicle', command.id);
    }

    await this.vehicles.remove(command.id);
  }
}
