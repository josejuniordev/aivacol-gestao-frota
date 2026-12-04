import { ConflictError } from '../../../../shared/domain/errors';
import {
  buildVehicle,
  createVehicleRepositoryMock,
} from '../../testing/vehicle-repository.mock';
import { CreateVehicleCommand } from '../commands/create-vehicle.command';
import { VehicleDataValidator } from '../vehicle-data-validator';
import { CreateVehicleUseCase } from './create-vehicle.use-case';

describe('CreateVehicleUseCase', () => {
  const vehicles = createVehicleRepositoryMock();
  const validator = {
    prepare: jest.fn(),
  } as unknown as jest.Mocked<VehicleDataValidator>;
  const useCase = new CreateVehicleUseCase(vehicles, validator);

  const command = new CreateVehicleCommand(
    'abc-1d23',
    '9bgks48u0rg123456',
    '12345678900',
    2024,
    1,
    'aivacol',
  );
  const normalized = {
    licensePlate: 'ABC1D23',
    chassis: '9BGKS48U0RG123456',
    renavam: '12345678900',
    year: 2024,
    modelId: 1,
  };

  beforeEach(() => jest.resetAllMocks());

  it('persists the validated data with the responsible user', async () => {
    validator.prepare.mockResolvedValue(normalized);
    vehicles.create.mockResolvedValue(buildVehicle());

    const result = await useCase.execute(command);

    expect(validator.prepare).toHaveBeenCalledWith({
      licensePlate: 'abc-1d23',
      chassis: '9bgks48u0rg123456',
      renavam: '12345678900',
      year: 2024,
      modelId: 1,
    });
    expect(vehicles.create).toHaveBeenCalledWith({
      ...normalized,
      createdBy: 'aivacol',
    });
    expect(result).toEqual(buildVehicle());
  });

  it('does not persist when validation fails', async () => {
    validator.prepare.mockRejectedValue(new ConflictError('duplicated'));

    await expect(useCase.execute(command)).rejects.toBeInstanceOf(
      ConflictError,
    );
    expect(vehicles.create).not.toHaveBeenCalled();
  });
});
