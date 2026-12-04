import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { AuditableEntity } from '../../../shared/infra/database/auditable.entity';
import { Brand } from '../domain/brand';

@Entity('brands')
export class BrandEntity extends AuditableEntity implements Brand {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 100, unique: true })
  name: string;
}
