import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../domain/user';
import { UserRepository } from '../domain/user.repository';
import { UserEntity } from './user.entity';

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {}

  findById(id: number): Promise<User | null> {
    return this.repository.findOneBy({ id });
  }

  findByNickname(nickname: string): Promise<User | null> {
    return this.repository.findOneBy({ nickname });
  }
}
