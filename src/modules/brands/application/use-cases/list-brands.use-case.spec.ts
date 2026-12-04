import { createBrandRepositoryMock } from '../../testing/brand-repository.mock';
import { ListBrandsQuery } from '../queries/list-brands.query';
import { ListBrandsUseCase } from './list-brands.use-case';

describe('ListBrandsUseCase', () => {
  const brands = createBrandRepositoryMock();
  const useCase = new ListBrandsUseCase(brands);

  beforeEach(() => jest.resetAllMocks());

  it('forwards pagination and a trimmed name filter', async () => {
    const page = { items: [], total: 0, page: 2, limit: 5 };
    brands.search.mockResolvedValue(page);

    const result = await useCase.execute(new ListBrandsQuery(2, 5, ' chev '));

    expect(brands.search).toHaveBeenCalledWith({
      page: 2,
      limit: 5,
      name: 'chev',
    });
    expect(result).toBe(page);
  });

  it('ignores a blank name filter', async () => {
    brands.search.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      limit: 20,
    });

    await useCase.execute(new ListBrandsQuery(1, 20, '   '));

    expect(brands.search).toHaveBeenCalledWith({
      page: 1,
      limit: 20,
      name: undefined,
    });
  });
});
