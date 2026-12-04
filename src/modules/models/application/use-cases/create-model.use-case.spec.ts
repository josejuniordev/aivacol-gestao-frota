import {
  BusinessRuleError,
  ConflictError,
} from '../../../../shared/domain/errors';
import {
  buildBrand,
  createBrandRepositoryMock,
} from '../../../brands/testing/brand-repository.mock';
import {
  buildModel,
  createModelRepositoryMock,
} from '../../testing/model-repository.mock';
import { CreateModelCommand } from '../commands/create-model.command';
import { CreateModelUseCase } from './create-model.use-case';

describe('CreateModelUseCase', () => {
  const models = createModelRepositoryMock();
  const brands = createBrandRepositoryMock();
  const useCase = new CreateModelUseCase(models, brands);

  beforeEach(() => jest.resetAllMocks());

  it('creates the model under an existing brand', async () => {
    brands.findById.mockResolvedValue(buildBrand());
    models.findByNameAndBrand.mockResolvedValue(null);
    models.create.mockResolvedValue(buildModel());

    const result = await useCase.execute(
      new CreateModelCommand(' Tracker ', 1, 'aivacol'),
    );

    expect(models.findByNameAndBrand).toHaveBeenCalledWith('Tracker', 1);
    expect(models.create).toHaveBeenCalledWith({
      name: 'Tracker',
      brandId: 1,
      createdBy: 'aivacol',
    });
    expect(result).toEqual(buildModel());
  });

  it('rejects a model without an existing brand', async () => {
    brands.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new CreateModelCommand('Tracker', 99, 'aivacol')),
    ).rejects.toBeInstanceOf(BusinessRuleError);
    expect(models.create).not.toHaveBeenCalled();
  });

  it('rejects a duplicated name inside the same brand', async () => {
    brands.findById.mockResolvedValue(buildBrand());
    models.findByNameAndBrand.mockResolvedValue(buildModel());

    await expect(
      useCase.execute(new CreateModelCommand('Tracker', 1, 'aivacol')),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(models.create).not.toHaveBeenCalled();
  });
});
