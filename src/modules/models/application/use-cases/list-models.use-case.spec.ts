import { createModelRepositoryMock } from '../../testing/model-repository.mock';
import { ListModelsQuery } from '../queries/list-models.query';
import { ListModelsUseCase } from './list-models.use-case';

describe('ListModelsUseCase', () => {
  const models = createModelRepositoryMock();
  const useCase = new ListModelsUseCase(models);

  beforeEach(() => jest.resetAllMocks());

  it('forwards pagination, trimmed name and brand filters', async () => {
    const page = { items: [], total: 0, page: 1, limit: 10 };
    models.search.mockResolvedValue(page);

    const result = await useCase.execute(
      new ListModelsQuery(1, 10, ' trac ', 3),
    );

    expect(models.search).toHaveBeenCalledWith({
      page: 1,
      limit: 10,
      name: 'trac',
      brandId: 3,
    });
    expect(result).toBe(page);
  });

  it('ignores a blank name filter', async () => {
    models.search.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      limit: 20,
    });

    await useCase.execute(new ListModelsQuery(1, 20, '  '));

    expect(models.search).toHaveBeenCalledWith({
      page: 1,
      limit: 20,
      name: undefined,
      brandId: undefined,
    });
  });
});
