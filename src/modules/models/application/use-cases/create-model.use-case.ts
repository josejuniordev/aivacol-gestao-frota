import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import {
  BusinessRuleError,
  ConflictError,
} from '../../../../shared/domain/errors';
import { BrandRepository } from '../../../brands/domain/brand.repository';
import { Model } from '../../domain/model';
import { ModelRepository } from '../../domain/model.repository';
import { CreateModelCommand } from '../commands/create-model.command';

@Injectable()
export class CreateModelUseCase implements UseCase<CreateModelCommand, Model> {
  constructor(
    private readonly models: ModelRepository,
    private readonly brands: BrandRepository,
  ) {}

  async execute(command: CreateModelCommand): Promise<Model> {
    const name = command.name.trim();

    if (!(await this.brands.findById(command.brandId))) {
      throw new BusinessRuleError(`Brand '${command.brandId}' does not exist`);
    }

    if (await this.models.findByNameAndBrand(name, command.brandId)) {
      throw new ConflictError(
        `Model '${name}' already exists for brand '${command.brandId}'`,
      );
    }

    return this.models.create({
      name,
      brandId: command.brandId,
      createdById: command.createdById,
    });
  }
}
