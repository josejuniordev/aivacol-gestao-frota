import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Raw, Repository } from 'typeorm';
import { Page } from '../../../shared/application/pagination';
import { Vehicle } from '../domain/vehicle';
import {
  VehicleData,
  VehicleRepository,
  VehicleSearchCriteria,
} from '../domain/vehicle.repository';
import { VehicleEntity } from './vehicle.entity';

const WITH_MODEL_AND_BRAND = { model: { brand: true } };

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

    const [items, total] = await this.repository.findAndCount({
      where,
      relations: WITH_MODEL_AND_BRAND,
      order: { licensePlate: 'ASC', id: 'ASC' },
      skip: (criteria.page - 1) * criteria.limit,
      take: criteria.limit,
    });
    return { items, total, page: criteria.page, limit: criteria.limit };
  }

  async create(data: VehicleData & { createdBy: string }): Promise<Vehicle> {
    const saved = await this.repository.save(this.repository.create(data));
    return this.repository.findOneOrFail({
      where: { id: saved.id },
      relations: WITH_MODEL_AND_BRAND,
    });
  }

  async update(id: number, data: VehicleData): Promise<Vehicle> {
    await this.repository.update({ id }, data);
    return this.repository.findOneOrFail({
      where: { id },
      relations: WITH_MODEL_AND_BRAND,
    });
  }

  async remove(id: number): Promise<void> {
    await this.repository.delete({ id });
  }

  private findOneWhere(
    where: FindOptionsWhere<VehicleEntity>,
  ): Promise<Vehicle | null> {
    return this.repository.findOne({
      where,
      relations: WITH_MODEL_AND_BRAND,
    });
  }
}
