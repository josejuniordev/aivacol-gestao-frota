import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { ConflictError, NotFoundError } from '../../../../shared/domain/errors';
import { Brand } from '../../domain/brand';
import { BrandRepository } from '../../domain/brand.repository';
import { UpdateBrandCommand } from '../commands/update-brand.command';

@Injectable()
export class UpdateBrandUseCase implements UseCase<UpdateBrandCommand, Brand> {
  constructor(private readonly brands: BrandRepository) {}

  async execute(command: UpdateBrandCommand): Promise<Brand> {
    const name = command.name.trim();

    if (!(await this.brands.findById(command.id))) {
      throw new NotFoundError('Brand', command.id);
    }

    const brandWithSameName = await this.brands.findByName(name);
    if (brandWithSameName && brandWithSameName.id !== command.id) {
      throw new ConflictError(`Brand '${name}' already exists`);
    }

    return this.brands.update(command.id, { name });
  }
}
