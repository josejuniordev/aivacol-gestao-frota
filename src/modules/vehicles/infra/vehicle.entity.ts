import {
  Column,
  Index,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AuditableEntity } from '../../../shared/infra/database/auditable.entity';
import { ModelEntity } from '../../models/infra/model.entity';
import { UserEntity } from '../../users/infra/user.entity';

@Entity('vehicles')
export class VehicleEntity extends AuditableEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'license_plate', type: 'varchar', length: 7, unique: true })
  licensePlate: string;

  @Column({ type: 'varchar', length: 17, unique: true })
  chassis: string;

  @Column({ type: 'varchar', length: 11, unique: true })
  renavam: string;

  @Column({ type: 'int' })
  year: number;

  @Index('IX_vehicles_model_id')
  @Column({ name: 'model_id', type: 'int' })
  modelId: number;

  @ManyToOne(() => ModelEntity, { nullable: false, onDelete: 'NO ACTION' })
  @JoinColumn({
    name: 'model_id',
    foreignKeyConstraintName: 'FK_vehicles_model',
  })
  model: ModelEntity;

  @ManyToOne(() => UserEntity, { nullable: false, onDelete: 'NO ACTION' })
  @JoinColumn({
    name: 'created_by',
    foreignKeyConstraintName: 'FK_vehicles_created_by',
  })
  createdBy: UserEntity;
}
