import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import {
  BusinessRuleError,
  ConflictError,
  NotFoundError,
} from '../../../../shared/domain/errors';
import { BrandRepository } from '../../../brands/domain/brand.repository';
import { Model } from '../../domain/model';
import { ModelRepository } from '../../domain/model.repository';
import { UpdateModelCommand } from '../commands/update-model.command';

@Injectable()
export class UpdateModelUseCase implements UseCase<UpdateModelCommand, Model> {
  constructor(
    private readonly models: ModelRepository,
    private readonly brands: BrandRepository,
  ) {}

  async execute(command: UpdateModelCommand): Promise<Model> {
    const name = command.name.trim();

    if (!(await this.models.findById(command.id))) {
      throw new NotFoundError('Model', command.id);
    }

    if (!(await this.brands.findById(command.brandId))) {
      throw new BusinessRuleError(`Brand '${command.brandId}' does not exist`);
    }

    const modelWithSameName = await this.models.findByNameAndBrand(
      name,
      command.brandId,
    );
    if (modelWithSameName && modelWithSameName.id !== command.id) {
      throw new ConflictError(
        `Model '${name}' already exists for brand '${command.brandId}'`,
      );
    }

    return this.models.update(command.id, {
      name,
      brandId: command.brandId,
    });
  }
}
