import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Raw, Repository } from 'typeorm';
import { Page } from '../../../shared/application/pagination';
import { Model } from '../domain/model';
import {
  ModelData,
  ModelRepository,
  ModelSearchCriteria,
} from '../domain/model.repository';
import { ModelEntity } from './model.entity';

const WITH_BRAND = { brand: true };

@Injectable()
export class TypeOrmModelRepository implements ModelRepository {
  constructor(
    @InjectRepository(ModelEntity)
    private readonly repository: Repository<ModelEntity>,
  ) {}

  findById(id: number): Promise<Model | null> {
    return this.repository.findOne({ where: { id }, relations: WITH_BRAND });
  }

  findByNameAndBrand(name: string, brandId: number): Promise<Model | null> {
    return this.repository.findOne({
      where: { name, brandId },
      relations: WITH_BRAND,
    });
  }

  async search(criteria: ModelSearchCriteria): Promise<Page<Model>> {
    const where: FindOptionsWhere<ModelEntity> = {};
    if (criteria.name) {
      where.name = Raw((column) => `${column} LIKE :name`, {
        name: `%${criteria.name}%`,
      });
    }
    if (criteria.brandId) {
      where.brandId = criteria.brandId;
    }

    const [items, total] = await this.repository.findAndCount({
      where,
      relations: WITH_BRAND,
      order: { name: 'ASC', id: 'ASC' },
      skip: (criteria.page - 1) * criteria.limit,
      take: criteria.limit,
    });
    return { items, total, page: criteria.page, limit: criteria.limit };
  }

  async create(data: ModelData & { createdBy: string }): Promise<Model> {
    const saved = await this.repository.save(this.repository.create(data));
    return this.repository.findOneOrFail({
      where: { id: saved.id },
      relations: WITH_BRAND,
    });
  }

  async update(id: number, data: ModelData): Promise<Model> {
    await this.repository.update({ id }, data);
    return this.repository.findOneOrFail({
      where: { id },
      relations: WITH_BRAND,
    });
  }

  async hasVehicles(id: number): Promise<boolean> {
    const row = await this.repository.manager
      .createQueryBuilder()
      .select('1', 'found')
      .from('vehicles', 'vehicle')
      .where('vehicle.model_id = :id', { id })
      .getRawOne();
    return Boolean(row);
  }

  async remove(id: number): Promise<void> {
    await this.repository.delete({ id });
  }
}
