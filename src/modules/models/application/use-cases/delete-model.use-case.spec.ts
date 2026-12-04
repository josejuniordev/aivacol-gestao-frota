import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import {
  buildModel,
  createModelRepositoryMock,
} from '../../testing/model-repository.mock';
import { DeleteModelCommand } from '../commands/delete-model.command';
import { DeleteModelUseCase } from './delete-model.use-case';

describe('DeleteModelUseCase', () => {
  const models = createModelRepositoryMock();
  const useCase = new DeleteModelUseCase(models);

  beforeEach(() => jest.resetAllMocks());

  it('removes an existing model', async () => {
    models.findById.mockResolvedValue(buildModel());
    models.hasVehicles.mockResolvedValue(false);

    await useCase.execute(new DeleteModelCommand(1));

    expect(models.remove).toHaveBeenCalledWith(1);
  });

  it('fails when the model does not exist', async () => {
    models.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new DeleteModelCommand(1)),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(models.remove).not.toHaveBeenCalled();
  });

  it('rejects removing a model that still has vehicles', async () => {
    models.findById.mockResolvedValue(buildModel());
    models.hasVehicles.mockResolvedValue(true);

    await expect(
      useCase.execute(new DeleteModelCommand(1)),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(models.remove).not.toHaveBeenCalled();
  });
});
