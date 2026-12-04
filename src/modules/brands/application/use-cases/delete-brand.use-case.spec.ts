import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import {
  buildBrand,
  createBrandRepositoryMock,
} from '../../testing/brand-repository.mock';
import { DeleteBrandCommand } from '../commands/delete-brand.command';
import { DeleteBrandUseCase } from './delete-brand.use-case';

describe('DeleteBrandUseCase', () => {
  const brands = createBrandRepositoryMock();
  const useCase = new DeleteBrandUseCase(brands);

  beforeEach(() => jest.resetAllMocks());

  it('removes an existing brand', async () => {
    brands.findById.mockResolvedValue(buildBrand());
    brands.hasModels.mockResolvedValue(false);

    await useCase.execute(new DeleteBrandCommand(1));

    expect(brands.remove).toHaveBeenCalledWith(1);
  });

  it('fails when the brand does not exist', async () => {
    brands.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new DeleteBrandCommand(1)),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(brands.remove).not.toHaveBeenCalled();
  });

  it('rejects removing a brand that still has models', async () => {
    brands.findById.mockResolvedValue(buildBrand());
    brands.hasModels.mockResolvedValue(true);

    await expect(
      useCase.execute(new DeleteBrandCommand(1)),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(brands.remove).not.toHaveBeenCalled();
  });
});
