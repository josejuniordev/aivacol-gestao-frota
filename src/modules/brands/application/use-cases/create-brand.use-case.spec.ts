import { ConflictError } from '../../../../shared/domain/errors';
import {
  buildBrand,
  createBrandRepositoryMock,
} from '../../testing/brand-repository.mock';
import { CreateBrandCommand } from '../commands/create-brand.command';
import { CreateBrandUseCase } from './create-brand.use-case';

describe('CreateBrandUseCase', () => {
  const brands = createBrandRepositoryMock();
  const useCase = new CreateBrandUseCase(brands);

  beforeEach(() => jest.resetAllMocks());

  it('creates the brand with a trimmed name and the responsible user', async () => {
    brands.findByName.mockResolvedValue(null);
    brands.create.mockResolvedValue(buildBrand());

    const result = await useCase.execute(
      new CreateBrandCommand('  Chevrolet  ', 'aivacol'),
    );

    expect(brands.findByName).toHaveBeenCalledWith('Chevrolet');
    expect(brands.create).toHaveBeenCalledWith({
      name: 'Chevrolet',
      createdBy: 'aivacol',
    });
    expect(result).toEqual(buildBrand());
  });

  it('rejects a duplicated name', async () => {
    brands.findByName.mockResolvedValue(buildBrand());

    await expect(
      useCase.execute(new CreateBrandCommand('Chevrolet', 'aivacol')),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(brands.create).not.toHaveBeenCalled();
  });
});
