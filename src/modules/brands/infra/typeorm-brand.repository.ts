import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Raw, Repository } from 'typeorm';
import { Page } from '../../../shared/application/pagination';
import { toAuditUser } from '../../../shared/infra/database/audit-user.mapper';
import { Brand } from '../domain/brand';
import {
  BrandRepository,
  BrandSearchCriteria,
} from '../domain/brand.repository';
import { BrandEntity } from './brand.entity';

const WITH_CREATOR = { createdBy: true };

function toBrand(entity: BrandEntity): Brand {
  return {
    id: entity.id,
    name: entity.name,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
    createdBy: toAuditUser(entity.createdBy),
  };
}

@Injectable()
export class TypeOrmBrandRepository implements BrandRepository {
  constructor(
    @InjectRepository(BrandEntity)
    private readonly repository: Repository<BrandEntity>,
  ) {}

  async findById(id: number): Promise<Brand | null> {
    const entity = await this.repository.findOne({
      where: { id },
      relations: WITH_CREATOR,
    });
    return entity && toBrand(entity);
  }

  async findByName(name: string): Promise<Brand | null> {
    const entity = await this.repository.findOne({
      where: { name },
      relations: WITH_CREATOR,
    });
    return entity && toBrand(entity);
  }

  async search(criteria: BrandSearchCriteria): Promise<Page<Brand>> {
    const [entities, total] = await this.repository.findAndCount({
      where: criteria.name
        ? {
            name: Raw((column) => `${column} LIKE :name`, {
              name: `%${criteria.name}%`,
            }),
          }
        : {},
      relations: WITH_CREATOR,
      order: { name: 'ASC', id: 'ASC' },
      skip: (criteria.page - 1) * criteria.limit,
      take: criteria.limit,
    });
    return {
      items: entities.map(toBrand),
      total,
      page: criteria.page,
      limit: criteria.limit,
    };
  }

  async create(data: { name: string; createdById: number }): Promise<Brand> {
    const saved = await this.repository.save(this.repository.create(data));
    return this.loadExisting(saved.id);
  }

  async update(id: number, data: { name: string }): Promise<Brand> {
    await this.repository.update({ id }, data);
    return this.loadExisting(id);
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

  private async loadExisting(id: number): Promise<Brand> {
    const entity = await this.repository.findOneOrFail({
      where: { id },
      relations: WITH_CREATOR,
    });
    return toBrand(entity);
  }
}
