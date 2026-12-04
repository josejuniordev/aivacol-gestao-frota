import { NotFoundError } from '../../../../shared/domain/errors';
import { User } from '../../../users/domain/user';
import { UserRepository } from '../../../users/domain/user.repository';
import { GetAuthenticatedUserQuery } from '../queries/get-authenticated-user.query';
import { GetAuthenticatedUserUseCase } from './get-authenticated-user.use-case';

describe('GetAuthenticatedUserUseCase', () => {
  let users: jest.Mocked<UserRepository>;
  let useCase: GetAuthenticatedUserUseCase;

  beforeEach(() => {
    users = { findById: jest.fn(), findByNickname: jest.fn() };
    useCase = new GetAuthenticatedUserUseCase(users);
  });

  it('returns the user without sensitive fields', async () => {
    users.findById.mockResolvedValue({
      id: 1,
      nickname: 'aivacol',
      name: 'Aivacol',
      email: 'aivacol@aivacol.com',
      passwordHash: 'hash',
    } as User);

    const result = await useCase.execute(new GetAuthenticatedUserQuery(1));

    expect(result).toEqual({
      id: 1,
      nickname: 'aivacol',
      name: 'Aivacol',
      email: 'aivacol@aivacol.com',
    });
  });

  it('fails when the user no longer exists', async () => {
    users.findById.mockResolvedValue(null);

    await expect(
      useCase.execute(new GetAuthenticatedUserQuery(99)),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
