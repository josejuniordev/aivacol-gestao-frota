import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import { BrandRepository } from '../../domain/brand.repository';
import { DeleteBrandCommand } from '../commands/delete-brand.command';

@Injectable()
export class DeleteBrandUseCase implements UseCase<DeleteBrandCommand, void> {
  constructor(private readonly brands: BrandRepository) {}

  async execute(command: DeleteBrandCommand): Promise<void> {
    if (!(await this.brands.findById(command.id))) {
      throw new NotFoundError('Brand', command.id);
    }

    if (await this.brands.hasModels(command.id)) {
      throw new ConflictError(
        `Brand '${command.id}' has models and cannot be removed`,
      );
    }

    await this.brands.remove(command.id);
  }
}
