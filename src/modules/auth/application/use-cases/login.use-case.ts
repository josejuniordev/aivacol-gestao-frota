import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { InvalidCredentialsError } from '../../../../shared/domain/errors';
import { UserRepository } from '../../../users/domain/user.repository';
import {
  AccessToken,
  AccessTokenIssuer,
} from '../../domain/access-token-issuer';
import { PasswordHasher } from '../../domain/password-hasher';
import { LoginCommand } from '../commands/login.command';

@Injectable()
export class LoginUseCase implements UseCase<LoginCommand, AccessToken> {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenIssuer: AccessTokenIssuer,
  ) {}

  async execute(command: LoginCommand): Promise<AccessToken> {
    const user = await this.users.findByNickname(command.nickname);
    if (!user) {
      throw new InvalidCredentialsError();
    }

    const passwordMatches = await this.passwordHasher.matches(
      command.password,
      user.passwordHash,
    );
    if (!passwordMatches) {
      throw new InvalidCredentialsError();
    }

    return this.tokenIssuer.issue({ userId: user.id, nickname: user.nickname });
  }
}
