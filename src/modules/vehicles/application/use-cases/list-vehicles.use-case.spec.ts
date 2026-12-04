import { createVehicleRepositoryMock } from '../../testing/vehicle-repository.mock';
import { ListVehiclesQuery } from '../queries/list-vehicles.query';
import { ListVehiclesUseCase } from './list-vehicles.use-case';

describe('ListVehiclesUseCase', () => {
  const vehicles = createVehicleRepositoryMock();
  const useCase = new ListVehiclesUseCase(vehicles);

  beforeEach(() => jest.resetAllMocks());

  it('forwards filters normalizing the license plate', async () => {
    const page = { items: [], total: 0, page: 1, limit: 10 };
    vehicles.search.mockResolvedValue(page);

    const result = await useCase.execute(
      new ListVehiclesQuery(1, 10, 'abc-1', 2, 3, 2024),
    );

    expect(vehicles.search).toHaveBeenCalledWith({
      page: 1,
      limit: 10,
      licensePlate: 'ABC1',
      modelId: 2,
      brandId: 3,
      year: 2024,
    });
    expect(result).toBe(page);
  });

  it('omits the license plate filter when it is not provided', async () => {
    vehicles.search.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      limit: 20,
    });

    await useCase.execute(new ListVehiclesQuery(1, 20));

    expect(vehicles.search).toHaveBeenCalledWith(
      expect.objectContaining({ licensePlate: undefined }),
    );
  });

  it('omits an empty license plate filter', async () => {
    vehicles.search.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      limit: 20,
    });

    await useCase.execute(new ListVehiclesQuery(1, 20, '--'));

    expect(vehicles.search).toHaveBeenCalledWith({
      page: 1,
      limit: 20,
      licensePlate: undefined,
      modelId: undefined,
      brandId: undefined,
      year: undefined,
    });
  });
});
