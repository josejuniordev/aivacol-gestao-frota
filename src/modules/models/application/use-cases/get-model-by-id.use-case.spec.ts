import { NotFoundError } from '../../../../shared/domain/errors';
import {
  buildModel,
  createModelRepositoryMock,
} from '../../testing/model-repository.mock';
import { GetModelByIdQuery } from '../queries/get-model-by-id.query';
import { GetModelByIdUseCase } from './get-model-by-id.use-case';

describe('GetModelByIdUseCase', () => {
  const models = createModelRepositoryMock();
  const useCase = new GetModelByIdUseCase(models);

  beforeEach(() => jest.resetAllMocks());

  it('returns the model', async () => {
    models.findById.mockResolvedValue(buildModel());

    await expect(useCase.execute(new GetModelByIdQuery(1))).resolves.toEqual(
      buildModel(),
    );
  });

  it('fails when the model does not exist', async () => {
    models.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new GetModelByIdQuery(1)),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
