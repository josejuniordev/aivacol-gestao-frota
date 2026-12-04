import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Raw, Repository } from 'typeorm';
import { Page } from '../../../shared/application/pagination';
import { withTranslatedErrors } from '../../../shared/infra/database/persistence-errors';
import { toAuditUser } from '../../../shared/infra/database/audit-user.mapper';
import { Model } from '../domain/model';
import {
  ModelData,
  ModelRepository,
  ModelSearchCriteria,
} from '../domain/model.repository';
import { ModelEntity } from './model.entity';

const WITH_BRAND_AND_CREATOR = { brand: true, createdBy: true };

const CONSTRAINT_MESSAGES = {
  UQ_models_brand_name: 'Model name already exists for this brand',
  FK_models_brand: 'Brand does not exist',
  FK_vehicles_model: 'Model has vehicles and cannot be removed',
};

export function toModel(entity: ModelEntity): Model {
  return {
    id: entity.id,
    name: entity.name,
    brandId: entity.brandId,
    brand: { id: entity.brand.id, name: entity.brand.name },
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
    createdBy: toAuditUser(entity.createdBy),
  };
}

@Injectable()
export class TypeOrmModelRepository implements ModelRepository {
  constructor(
    @InjectRepository(ModelEntity)
    private readonly repository: Repository<ModelEntity>,
  ) {}

  async findById(id: number): Promise<Model | null> {
    const entity = await this.repository.findOne({
      where: { id },
      relations: WITH_BRAND_AND_CREATOR,
    });
    return entity && toModel(entity);
  }

  async findByNameAndBrand(
    name: string,
    brandId: number,
  ): Promise<Model | null> {
    const entity = await this.repository.findOne({
      where: { name, brandId },
      relations: WITH_BRAND_AND_CREATOR,
    });
    return entity && toModel(entity);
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

    const [entities, total] = await this.repository.findAndCount({
      where,
      relations: WITH_BRAND_AND_CREATOR,
      order: { name: 'ASC', id: 'ASC' },
      skip: (criteria.page - 1) * criteria.limit,
      take: criteria.limit,
    });
    return {
      items: entities.map(toModel),
      total,
      page: criteria.page,
      limit: criteria.limit,
    };
  }

  async create(data: ModelData & { createdById: number }): Promise<Model> {
    const saved = await withTranslatedErrors(
      () => this.repository.save(this.repository.create(data)),
      CONSTRAINT_MESSAGES,
    );
    return this.loadExisting(saved.id);
  }

  async update(id: number, data: ModelData): Promise<Model> {
    await withTranslatedErrors(
      () => this.repository.update({ id }, data),
      CONSTRAINT_MESSAGES,
    );
    return this.loadExisting(id);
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
    await withTranslatedErrors(
      () => this.repository.delete({ id }),
      CONSTRAINT_MESSAGES,
    );
  }

  private async loadExisting(id: number): Promise<Model> {
    const entity = await this.repository.findOneOrFail({
      where: { id },
      relations: WITH_BRAND_AND_CREATOR,
    });
    return toModel(entity);
  }
}
