import {
  BusinessRuleError,
  ConflictError,
  NotFoundError,
} from '../../../../shared/domain/errors';
import {
  buildBrand,
  createBrandRepositoryMock,
} from '../../../brands/testing/brand-repository.mock';
import {
  buildModel,
  createModelRepositoryMock,
} from '../../testing/model-repository.mock';
import { UpdateModelCommand } from '../commands/update-model.command';
import { UpdateModelUseCase } from './update-model.use-case';

describe('UpdateModelUseCase', () => {
  const models = createModelRepositoryMock();
  const brands = createBrandRepositoryMock();
  const useCase = new UpdateModelUseCase(models, brands);

  beforeEach(() => jest.resetAllMocks());

  it('updates name and brand', async () => {
    models.findById.mockResolvedValue(buildModel());
    brands.findById.mockResolvedValue(buildBrand({ id: 2, name: 'Fiat' }));
    models.findByNameAndBrand.mockResolvedValue(null);
    models.update.mockResolvedValue(buildModel({ name: 'Argo', brandId: 2 }));

    const result = await useCase.execute(
      new UpdateModelCommand(1, ' Argo ', 2),
    );

    expect(models.update).toHaveBeenCalledWith(1, { name: 'Argo', brandId: 2 });
    expect(result.name).toBe('Argo');
  });

  it('allows keeping the current name and brand', async () => {
    models.findById.mockResolvedValue(buildModel());
    brands.findById.mockResolvedValue(buildBrand());
    models.findByNameAndBrand.mockResolvedValue(buildModel());
    models.update.mockResolvedValue(buildModel());

    await expect(
      useCase.execute(new UpdateModelCommand(1, 'Tracker', 1)),
    ).resolves.toEqual(buildModel());
  });

  it('fails when the model does not exist', async () => {
    models.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new UpdateModelCommand(9, 'Tracker', 1)),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('rejects a brand that does not exist', async () => {
    models.findById.mockResolvedValue(buildModel());
    brands.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new UpdateModelCommand(1, 'Tracker', 99)),
    ).rejects.toBeInstanceOf(BusinessRuleError);
  });

  it('rejects a name used by another model of the same brand', async () => {
    models.findById.mockResolvedValue(buildModel());
    brands.findById.mockResolvedValue(buildBrand());
    models.findByNameAndBrand.mockResolvedValue(buildModel({ id: 2 }));

    await expect(
      useCase.execute(new UpdateModelCommand(1, 'Tracker', 1)),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(models.update).not.toHaveBeenCalled();
  });
});
