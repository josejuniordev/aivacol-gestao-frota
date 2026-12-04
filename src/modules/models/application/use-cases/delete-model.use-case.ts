import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { NotFoundError } from '../../../../shared/domain/errors';
import { ModelRepository } from '../../domain/model.repository';
import { DeleteModelCommand } from '../commands/delete-model.command';

@Injectable()
export class DeleteModelUseCase implements UseCase<DeleteModelCommand, void> {
  constructor(private readonly models: ModelRepository) {}

  async execute(command: DeleteModelCommand): Promise<void> {
    if (!(await this.models.findById(command.id))) {
      throw new NotFoundError('Model', command.id);
    }

    await this.models.remove(command.id);
  }
}
