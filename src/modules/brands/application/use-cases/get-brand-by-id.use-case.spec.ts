import { NotFoundError } from '../../../../shared/domain/errors';
import {
  buildBrand,
  createBrandRepositoryMock,
} from '../../testing/brand-repository.mock';
import { GetBrandByIdQuery } from '../queries/get-brand-by-id.query';
import { GetBrandByIdUseCase } from './get-brand-by-id.use-case';

describe('GetBrandByIdUseCase', () => {
  const brands = createBrandRepositoryMock();
  const useCase = new GetBrandByIdUseCase(brands);

  beforeEach(() => jest.resetAllMocks());

  it('returns the brand', async () => {
    brands.findById.mockResolvedValue(buildBrand());

    await expect(useCase.execute(new GetBrandByIdQuery(1))).resolves.toEqual(
      buildBrand(),
    );
  });

  it('fails when the brand does not exist', async () => {
    brands.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new GetBrandByIdQuery(1)),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
