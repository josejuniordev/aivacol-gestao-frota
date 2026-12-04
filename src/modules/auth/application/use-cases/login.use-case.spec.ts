import { InvalidCredentialsError } from '../../../../shared/domain/errors';
import { User } from '../../../users/domain/user';
import { UserRepository } from '../../../users/domain/user.repository';
import { AccessTokenIssuer } from '../../domain/access-token-issuer';
import { PasswordHasher } from '../../domain/password-hasher';
import { LoginCommand } from '../commands/login.command';
import { LoginUseCase } from './login.use-case';

describe('LoginUseCase', () => {
  const storedUser = {
    id: 7,
    nickname: 'aivacol',
    passwordHash: 'stored-hash',
  } as User;

  let users: jest.Mocked<UserRepository>;
  let passwordHasher: jest.Mocked<PasswordHasher>;
  let tokenIssuer: jest.Mocked<AccessTokenIssuer>;
  let useCase: LoginUseCase;

  beforeEach(() => {
    users = { findById: jest.fn(), findByNickname: jest.fn() };
    passwordHasher = { hash: jest.fn(), matches: jest.fn() };
    tokenIssuer = { issue: jest.fn() };
    useCase = new LoginUseCase(users, passwordHasher, tokenIssuer);
  });

  it('issues a token when credentials are valid', async () => {
    users.findByNickname.mockResolvedValue(storedUser);
    passwordHasher.matches.mockResolvedValue(true);
    tokenIssuer.issue.mockResolvedValue({
      accessToken: 'jwt',
      tokenType: 'Bearer',
      expiresIn: 3600,
    });

    const result = await useCase.execute(new LoginCommand('aivacol', 'secret'));

    expect(passwordHasher.matches).toHaveBeenCalledWith(
      'secret',
      'stored-hash',
    );
    expect(tokenIssuer.issue).toHaveBeenCalledWith({
      userId: 7,
      nickname: 'aivacol',
    });
    expect(result).toEqual({
      accessToken: 'jwt',
      tokenType: 'Bearer',
      expiresIn: 3600,
    });
  });

  it('rejects an unknown nickname', async () => {
    users.findByNickname.mockResolvedValue(null);

    await expect(
      useCase.execute(new LoginCommand('ghost', 'secret')),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
    expect(tokenIssuer.issue).not.toHaveBeenCalled();
  });

  it('rejects a wrong password', async () => {
    users.findByNickname.mockResolvedValue(storedUser);
    passwordHasher.matches.mockResolvedValue(false);

    await expect(
      useCase.execute(new LoginCommand('aivacol', 'wrong')),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
    expect(tokenIssuer.issue).not.toHaveBeenCalled();
  });
});
