import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { ConflictError } from '../../../../shared/domain/errors';
import { Brand } from '../../domain/brand';
import { BrandRepository } from '../../domain/brand.repository';
import { CreateBrandCommand } from '../commands/create-brand.command';

@Injectable()
export class CreateBrandUseCase implements UseCase<CreateBrandCommand, Brand> {
  constructor(private readonly brands: BrandRepository) {}

  async execute(command: CreateBrandCommand): Promise<Brand> {
    const name = command.name.trim();

    if (await this.brands.findByName(name)) {
      throw new ConflictError(`Brand '${name}' already exists`);
    }

    return this.brands.create({ name, createdById: command.createdById });
  }
}
