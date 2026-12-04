import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TimestampedEntity } from '../../../shared/infra/database/timestamped.entity';
import { User } from '../domain/user';

@Entity('users')
export class UserEntity extends TimestampedEntity implements User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'nvarchar', length: 50, unique: true })
  nickname: string;

  @Column({ type: 'nvarchar', length: 150 })
  name: string;

  @Column({ type: 'nvarchar', length: 255, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'nvarchar', length: 100 })
  passwordHash: string;

  @Column({ name: 'created_by', type: 'int', nullable: true })
  createdById: number | null;

  @ManyToOne(() => UserEntity, { nullable: true, onDelete: 'NO ACTION' })
  @JoinColumn({
    name: 'created_by',
    foreignKeyConstraintName: 'FK_users_created_by',
  })
  createdBy: UserEntity | null;
}
