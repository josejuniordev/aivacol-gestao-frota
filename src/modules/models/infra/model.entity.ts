import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { AuditableEntity } from '../../../shared/infra/database/auditable.entity';
import { BrandEntity } from '../../brands/infra/brand.entity';
import { Model } from '../domain/model';

@Entity('models')
@Unique('UQ_models_brand_name', ['brandId', 'name'])
export class ModelEntity extends AuditableEntity implements Model {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 100 })
  name: string;

  @Column({ name: 'brand_id', type: 'int' })
  brandId: number;

  @ManyToOne(() => BrandEntity, { nullable: false, onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'brand_id', foreignKeyConstraintName: 'FK_models_brand' })
  brand: BrandEntity;
}
