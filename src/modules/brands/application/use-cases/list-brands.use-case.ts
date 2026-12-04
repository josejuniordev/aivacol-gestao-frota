import { Injectable } from '@nestjs/common';
import { Page } from '../../../../shared/application/pagination';
import { UseCase } from '../../../../shared/application/use-case';
import { Brand } from '../../domain/brand';
import { BrandRepository } from '../../domain/brand.repository';
import { ListBrandsQuery } from '../queries/list-brands.query';

@Injectable()
export class ListBrandsUseCase implements UseCase<
  ListBrandsQuery,
  Page<Brand>
> {
  constructor(private readonly brands: BrandRepository) {}

  execute(query: ListBrandsQuery): Promise<Page<Brand>> {
    return this.brands.search({
      page: query.page,
      limit: query.limit,
      name: query.name?.trim() || undefined,
    });
  }
}
