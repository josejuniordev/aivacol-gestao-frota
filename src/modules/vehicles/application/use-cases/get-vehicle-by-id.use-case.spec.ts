import { NotFoundError } from '../../../../shared/domain/errors';
import {
  buildVehicle,
  createVehicleRepositoryMock,
} from '../../testing/vehicle-repository.mock';
import { GetVehicleByIdQuery } from '../queries/get-vehicle-by-id.query';
import { GetVehicleByIdUseCase } from './get-vehicle-by-id.use-case';

describe('GetVehicleByIdUseCase', () => {
  const vehicles = createVehicleRepositoryMock();
  const useCase = new GetVehicleByIdUseCase(vehicles);

  beforeEach(() => jest.resetAllMocks());

  it('returns the vehicle', async () => {
    vehicles.findById.mockResolvedValue(buildVehicle());

    await expect(useCase.execute(new GetVehicleByIdQuery(1))).resolves.toEqual(
      buildVehicle(),
    );
  });

  it('fails when the vehicle does not exist', async () => {
    vehicles.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new GetVehicleByIdQuery(1)),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
