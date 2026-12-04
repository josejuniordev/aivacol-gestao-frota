import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Raw, Repository } from 'typeorm';
import { Page } from '../../../shared/application/pagination';
import { Brand } from '../domain/brand';
import {
  BrandRepository,
  BrandSearchCriteria,
} from '../domain/brand.repository';
import { BrandEntity } from './brand.entity';

@Injectable()
export class TypeOrmBrandRepository implements BrandRepository {
  constructor(
    @InjectRepository(BrandEntity)
    private readonly repository: Repository<BrandEntity>,
  ) {}

  findById(id: number): Promise<Brand | null> {
    return this.repository.findOneBy({ id });
  }

  findByName(name: string): Promise<Brand | null> {
    return this.repository.findOneBy({ name });
  }

  async search(criteria: BrandSearchCriteria): Promise<Page<Brand>> {
    const [items, total] = await this.repository.findAndCount({
      where: criteria.name
        ? {
            name: Raw((column) => `${column} LIKE :name`, {
              name: `%${criteria.name}%`,
            }),
          }
        : {},
      order: { name: 'ASC', id: 'ASC' },
      skip: (criteria.page - 1) * criteria.limit,
      take: criteria.limit,
    });
    return { items, total, page: criteria.page, limit: criteria.limit };
  }

  create(data: { name: string; createdBy: string }): Promise<Brand> {
    return this.repository.save(this.repository.create(data));
  }

  async update(id: number, data: { name: string }): Promise<Brand> {
    await this.repository.update({ id }, data);
    return this.repository.findOneByOrFail({ id });
  }

  async hasModels(id: number): Promise<boolean> {
    const row = await this.repository.manager
      .createQueryBuilder()
      .select('1', 'found')
      .from('models', 'model')
      .where('model.brand_id = :id', { id })
      .getRawOne();
    return Boolean(row);
  }

  async remove(id: number): Promise<void> {
    await this.repository.delete({ id });
  }
}
