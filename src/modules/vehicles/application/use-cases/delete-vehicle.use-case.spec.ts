import { NotFoundError } from '../../../../shared/domain/errors';
import {
  buildVehicle,
  createVehicleRepositoryMock,
} from '../../testing/vehicle-repository.mock';
import { DeleteVehicleCommand } from '../commands/delete-vehicle.command';
import { DeleteVehicleUseCase } from './delete-vehicle.use-case';

describe('DeleteVehicleUseCase', () => {
  const vehicles = createVehicleRepositoryMock();
  const useCase = new DeleteVehicleUseCase(vehicles);

  beforeEach(() => jest.resetAllMocks());

  it('removes an existing vehicle', async () => {
    vehicles.findById.mockResolvedValue(buildVehicle());

    await useCase.execute(new DeleteVehicleCommand(1));

    expect(vehicles.remove).toHaveBeenCalledWith(1);
  });

  it('fails when the vehicle does not exist', async () => {
    vehicles.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new DeleteVehicleCommand(1)),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(vehicles.remove).not.toHaveBeenCalled();
  });
});
