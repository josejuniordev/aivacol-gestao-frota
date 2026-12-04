import { DataSource } from 'typeorm';
import { BcryptPasswordHasher } from '../../modules/auth/infra/bcrypt-password-hasher';
import { UserEntity } from '../../modules/users/infra/user.entity';

export const DEFAULT_USER = {
  nickname: 'aivacol',
  name: 'Aivacol',
  email: 'aivacol@aivacol.com',
  createdBy: 'system',
};

export async function seedDefaultUser(
  dataSource: DataSource,
  plainPassword: string,
): Promise<void> {
  const users = dataSource.getRepository(UserEntity);
  const passwordHash = await new BcryptPasswordHasher().hash(plainPassword);
  const existing = await users.findOneBy({ nickname: DEFAULT_USER.nickname });

  if (existing) {
    await users.update({ id: existing.id }, { passwordHash });
    return;
  }
  await users.save(users.create({ ...DEFAULT_USER, passwordHash }));
}
