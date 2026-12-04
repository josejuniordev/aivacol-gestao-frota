import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Raw, Repository } from 'typeorm';
import { Page } from '../../../shared/application/pagination';
import { withTranslatedErrors } from '../../../shared/infra/database/persistence-errors';
import { toAuditUser } from '../../../shared/infra/database/audit-user.mapper';
import { Vehicle } from '../domain/vehicle';
import {
  VehicleData,
  VehicleRepository,
  VehicleSearchCriteria,
} from '../domain/vehicle.repository';
import { VehicleEntity } from './vehicle.entity';

const WITH_MODEL_BRAND_AND_CREATOR = {
  model: { brand: true },
  createdBy: true,
};

const CONSTRAINT_MESSAGES = {
  UQ_vehicles_license_plate: 'License plate is already registered',
  UQ_vehicles_chassis: 'Chassis is already registered',
  UQ_vehicles_renavam: 'Renavam is already registered',
  FK_vehicles_model: 'Model does not exist',
};

function toVehicle(entity: VehicleEntity): Vehicle {
  return {
    id: entity.id,
    licensePlate: entity.licensePlate,
    chassis: entity.chassis,
    renavam: entity.renavam,
    year: entity.year,
    modelId: entity.modelId,
    model: {
      id: entity.model.id,
      name: entity.model.name,
      brand: { id: entity.model.brand.id, name: entity.model.brand.name },
    },
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
    createdBy: toAuditUser(entity.createdBy),
  };
}

@Injectable()
export class TypeOrmVehicleRepository implements VehicleRepository {
  constructor(
    @InjectRepository(VehicleEntity)
    private readonly repository: Repository<VehicleEntity>,
  ) {}

  findById(id: number): Promise<Vehicle | null> {
    return this.findOneWhere({ id });
  }

  findByLicensePlate(licensePlate: string): Promise<Vehicle | null> {
    return this.findOneWhere({ licensePlate });
  }

  findByChassis(chassis: string): Promise<Vehicle | null> {
    return this.findOneWhere({ chassis });
  }

  findByRenavam(renavam: string): Promise<Vehicle | null> {
    return this.findOneWhere({ renavam });
  }

  async search(criteria: VehicleSearchCriteria): Promise<Page<Vehicle>> {
    const where: FindOptionsWhere<VehicleEntity> = {};
    if (criteria.licensePlate) {
      where.licensePlate = Raw((column) => `${column} LIKE :licensePlate`, {
        licensePlate: `%${criteria.licensePlate}%`,
      });
    }
    if (criteria.modelId) {
      where.modelId = criteria.modelId;
    }
    if (criteria.year) {
      where.year = criteria.year;
    }
    if (criteria.brandId) {
      where.model = { brandId: criteria.brandId };
    }

    const [entities, total] = await this.repository.findAndCount({
      where,
      relations: WITH_MODEL_BRAND_AND_CREATOR,
      order: { licensePlate: 'ASC', id: 'ASC' },
      skip: (criteria.page - 1) * criteria.limit,
      take: criteria.limit,
    });
    return {
      items: entities.map(toVehicle),
      total,
      page: criteria.page,
      limit: criteria.limit,
    };
  }

  async create(data: VehicleData & { createdById: number }): Promise<Vehicle> {
    const saved = await withTranslatedErrors(
      () => this.repository.save(this.repository.create(data)),
      CONSTRAINT_MESSAGES,
    );
    return this.loadExisting(saved.id);
  }

  async update(id: number, data: VehicleData): Promise<Vehicle> {
    await withTranslatedErrors(
      () => this.repository.update({ id }, data),
      CONSTRAINT_MESSAGES,
    );
    return this.loadExisting(id);
  }

  async remove(id: number): Promise<void> {
    await withTranslatedErrors(
      () => this.repository.delete({ id }),
      CONSTRAINT_MESSAGES,
    );
  }

  private async findOneWhere(
    where: FindOptionsWhere<VehicleEntity>,
  ): Promise<Vehicle | null> {
    const entity = await this.repository.findOne({
      where,
      relations: WITH_MODEL_BRAND_AND_CREATOR,
    });
    return entity && toVehicle(entity);
  }

  private async loadExisting(id: number): Promise<Vehicle> {
    const entity = await this.repository.findOneOrFail({
      where: { id },
      relations: WITH_MODEL_BRAND_AND_CREATOR,
    });
    return toVehicle(entity);
  }
}
