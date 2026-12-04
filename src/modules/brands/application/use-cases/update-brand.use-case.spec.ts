import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import {
  buildBrand,
  createBrandRepositoryMock,
} from '../../testing/brand-repository.mock';
import { UpdateBrandCommand } from '../commands/update-brand.command';
import { UpdateBrandUseCase } from './update-brand.use-case';

describe('UpdateBrandUseCase', () => {
  const brands = createBrandRepositoryMock();
  const useCase = new UpdateBrandUseCase(brands);

  beforeEach(() => jest.resetAllMocks());

  it('updates the name', async () => {
    brands.findById.mockResolvedValue(buildBrand());
    brands.findByName.mockResolvedValue(null);
    brands.update.mockResolvedValue(buildBrand({ name: 'Fiat' }));

    const result = await useCase.execute(new UpdateBrandCommand(1, ' Fiat '));

    expect(brands.update).toHaveBeenCalledWith(1, { name: 'Fiat' });
    expect(result.name).toBe('Fiat');
  });

  it('allows keeping the current name', async () => {
    brands.findById.mockResolvedValue(buildBrand());
    brands.findByName.mockResolvedValue(buildBrand());
    brands.update.mockResolvedValue(buildBrand());

    await expect(
      useCase.execute(new UpdateBrandCommand(1, 'Chevrolet')),
    ).resolves.toEqual(buildBrand());
  });

  it('fails when the brand does not exist', async () => {
    brands.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new UpdateBrandCommand(9, 'Fiat')),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('rejects a name used by another brand', async () => {
    brands.findById.mockResolvedValue(buildBrand());
    brands.findByName.mockResolvedValue(buildBrand({ id: 2, name: 'Fiat' }));

    await expect(
      useCase.execute(new UpdateBrandCommand(1, 'Fiat')),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(brands.update).not.toHaveBeenCalled();
  });
});
