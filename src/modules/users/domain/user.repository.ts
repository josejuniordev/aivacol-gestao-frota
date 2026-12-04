import { User } from './user';

export abstract class UserRepository {
  abstract findById(id: number): Promise<User | null>;
  abstract findByNickname(nickname: string): Promise<User | null>;
}
