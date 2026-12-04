import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { AuditableEntity } from '../../../shared/infra/database/auditable.entity';
import { User } from '../domain/user';

@Entity('users')
export class UserEntity extends AuditableEntity implements User {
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
}
