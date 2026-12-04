import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AuditableEntity } from '../../../shared/infra/database/auditable.entity';
import { ModelEntity } from '../../models/infra/model.entity';
import { Vehicle } from '../domain/vehicle';

@Entity('vehicles')
export class VehicleEntity extends AuditableEntity implements Vehicle {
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

  @Column({ name: 'model_id', type: 'int' })
  modelId: number;

  @ManyToOne(() => ModelEntity, { nullable: false, onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'model_id' })
  model: ModelEntity;
}
