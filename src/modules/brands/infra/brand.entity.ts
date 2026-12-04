import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AuditableEntity } from '../../../shared/infra/database/auditable.entity';
import { UserEntity } from '../../users/infra/user.entity';

@Entity('brands')
export class BrandEntity extends AuditableEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 100, unique: true })
  name: string;

  @ManyToOne(() => UserEntity, { nullable: false, onDelete: 'NO ACTION' })
  @JoinColumn({
    name: 'created_by',
    foreignKeyConstraintName: 'FK_brands_created_by',
  })
  createdBy: UserEntity;
}
