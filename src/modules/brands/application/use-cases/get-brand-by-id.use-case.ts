import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { NotFoundError } from '../../../../shared/domain/errors';
import { Brand } from '../../domain/brand';
import { BrandRepository } from '../../domain/brand.repository';
import { GetBrandByIdQuery } from '../queries/get-brand-by-id.query';

@Injectable()
export class GetBrandByIdUseCase implements UseCase<GetBrandByIdQuery, Brand> {
  constructor(private readonly brands: BrandRepository) {}

  async execute(query: GetBrandByIdQuery): Promise<Brand> {
    const brand = await this.brands.findById(query.id);
    if (!brand) {
      throw new NotFoundError('Brand', query.id);
    }
    return brand;
  }
}
