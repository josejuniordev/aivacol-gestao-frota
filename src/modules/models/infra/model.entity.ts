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
import { UserEntity } from '../../users/infra/user.entity';

@Entity('models')
@Unique('UQ_models_brand_name', ['brandId', 'name'])
export class ModelEntity extends AuditableEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 100 })
  name: string;

  @Column({ name: 'brand_id', type: 'int' })
  brandId: number;

  @ManyToOne(() => BrandEntity, { nullable: false, onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'brand_id', foreignKeyConstraintName: 'FK_models_brand' })
  brand: BrandEntity;

  @ManyToOne(() => UserEntity, { nullable: false, onDelete: 'NO ACTION' })
  @JoinColumn({
    name: 'created_by',
    foreignKeyConstraintName: 'FK_models_created_by',
  })
  createdBy: UserEntity;
}
