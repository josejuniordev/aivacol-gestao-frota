import { Column } from 'typeorm';
import { TimestampedEntity } from './timestamped.entity';

export abstract class AuditableEntity extends TimestampedEntity {
  @Column({ name: 'created_by', type: 'int' })
  createdById: number;
}
