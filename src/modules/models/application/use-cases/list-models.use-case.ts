import { Injectable } from '@nestjs/common';
import { Page } from '../../../../shared/application/pagination';
import { UseCase } from '../../../../shared/application/use-case';
import { Model } from '../../domain/model';
import { ModelRepository } from '../../domain/model.repository';
import { ListModelsQuery } from '../queries/list-models.query';

@Injectable()
export class ListModelsUseCase implements UseCase<
  ListModelsQuery,
  Page<Model>
> {
  constructor(private readonly models: ModelRepository) {}

  execute(query: ListModelsQuery): Promise<Page<Model>> {
    return this.models.search({
      page: query.page,
      limit: query.limit,
      name: query.name?.trim() || undefined,
      brandId: query.brandId,
    });
  }
}
