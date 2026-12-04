import { NotFoundError } from '../../../../shared/domain/errors';
import {
  buildVehicle,
  createVehicleRepositoryMock,
} from '../../testing/vehicle-repository.mock';
import { UpdateVehicleCommand } from '../commands/update-vehicle.command';
import { VehicleDataValidator } from '../vehicle-data-validator';
import { UpdateVehicleUseCase } from './update-vehicle.use-case';

describe('UpdateVehicleUseCase', () => {
  const vehicles = createVehicleRepositoryMock();
  const validator = {
    prepare: jest.fn(),
  } as unknown as jest.Mocked<VehicleDataValidator>;
  const useCase = new UpdateVehicleUseCase(vehicles, validator);

  const command = new UpdateVehicleCommand(
    3,
    'ABC1D23',
    '9BGKS48U0RG123456',
    '12345678900',
    2025,
    2,
  );
  const normalized = {
    licensePlate: 'ABC1D23',
    chassis: '9BGKS48U0RG123456',
    renavam: '12345678900',
    year: 2025,
    modelId: 2,
  };

  beforeEach(() => jest.resetAllMocks());

  it('validates ignoring the current vehicle and persists the update', async () => {
    vehicles.findById.mockResolvedValue(buildVehicle({ id: 3 }));
    validator.prepare.mockResolvedValue(normalized);
    vehicles.update.mockResolvedValue(buildVehicle({ id: 3, year: 2025 }));

    const result = await useCase.execute(command);

    expect(validator.prepare).toHaveBeenCalledWith(normalized, 3);
    expect(vehicles.update).toHaveBeenCalledWith(3, normalized);
    expect(result.year).toBe(2025);
  });

  it('fails when the vehicle does not exist', async () => {
    vehicles.findById.mockResolvedValue(null);

    await expect(useCase.execute(command)).rejects.toBeInstanceOf(
      NotFoundError,
    );
    expect(validator.prepare).not.toHaveBeenCalled();
  });
});
