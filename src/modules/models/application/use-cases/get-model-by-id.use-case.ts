import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { NotFoundError } from '../../../../shared/domain/errors';
import { Model } from '../../domain/model';
import { ModelRepository } from '../../domain/model.repository';
import { GetModelByIdQuery } from '../queries/get-model-by-id.query';

@Injectable()
export class GetModelByIdUseCase implements UseCase<GetModelByIdQuery, Model> {
  constructor(private readonly models: ModelRepository) {}

  async execute(query: GetModelByIdQuery): Promise<Model> {
    const model = await this.models.findById(query.id);
    if (!model) {
      throw new NotFoundError('Model', query.id);
    }
    return model;
  }
}
