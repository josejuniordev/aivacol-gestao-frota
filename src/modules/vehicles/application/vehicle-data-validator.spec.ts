import {
  BusinessRuleError,
  ConflictError,
} from '../../../shared/domain/errors';
import {
  buildModel,
  createModelRepositoryMock,
} from '../../models/testing/model-repository.mock';
import { VehicleData } from '../domain/vehicle.repository';
import {
  buildVehicle,
  createVehicleRepositoryMock,
} from '../testing/vehicle-repository.mock';
import { VehicleDataValidator } from './vehicle-data-validator';

describe('VehicleDataValidator', () => {
  const vehicles = createVehicleRepositoryMock();
  const models = createModelRepositoryMock();
  const validator = new VehicleDataValidator(vehicles, models);

  const validInput: VehicleData = {
    licensePlate: 'abc-1d23',
    chassis: '9bgks48u0rg123456',
    renavam: '12345678900',
    year: 2024,
    modelId: 1,
  };

  beforeEach(() => {
    jest.resetAllMocks();
    models.findById.mockResolvedValue(buildModel());
    vehicles.findByLicensePlate.mockResolvedValue(null);
    vehicles.findByChassis.mockResolvedValue(null);
    vehicles.findByRenavam.mockResolvedValue(null);
  });

  it('returns the normalized data when everything is valid', async () => {
    await expect(validator.prepare(validInput)).resolves.toEqual({
      licensePlate: 'ABC1D23',
      chassis: '9BGKS48U0RG123456',
      renavam: '12345678900',
      year: 2024,
      modelId: 1,
    });
  });

  it.each([
    ['license plate', { licensePlate: 'INVALID' }],
    ['chassis', { chassis: 'SHORT' }],
    ['renavam', { renavam: '12345678901' }],
    ['year', { year: 1800 }],
  ])('rejects an invalid %s', async (_field, override) => {
    await expect(
      validator.prepare({ ...validInput, ...override }),
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it('rejects a model that does not exist', async () => {
    models.findById.mockResolvedValue(null);

    await expect(validator.prepare(validInput)).rejects.toBeInstanceOf(
      BusinessRuleError,
    );
  });

  it.each([
    ['license plate', 'findByLicensePlate'],
    ['chassis', 'findByChassis'],
    ['renavam', 'findByRenavam'],
  ] as const)('rejects a duplicated %s', async (_field, method) => {
    vehicles[method].mockResolvedValue(buildVehicle({ id: 5 }));

    await expect(validator.prepare(validInput)).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('ignores the vehicle being updated when checking uniqueness', async () => {
    vehicles.findByLicensePlate.mockResolvedValue(buildVehicle({ id: 5 }));
    vehicles.findByChassis.mockResolvedValue(buildVehicle({ id: 5 }));
    vehicles.findByRenavam.mockResolvedValue(buildVehicle({ id: 5 }));

    await expect(validator.prepare(validInput, 5)).resolves.toBeDefined();
  });
});
