import { Injectable } from '@nestjs/common';
import { UseCase } from '../../../../shared/application/use-case';
import { NotFoundError } from '../../../../shared/domain/errors';
import { UserRepository } from '../../../users/domain/user.repository';
import { GetAuthenticatedUserQuery } from '../queries/get-authenticated-user.query';

export interface AuthenticatedUserView {
  id: number;
  nickname: string;
  name: string;
  email: string;
}

@Injectable()
export class GetAuthenticatedUserUseCase implements UseCase<
  GetAuthenticatedUserQuery,
  AuthenticatedUserView
> {
  constructor(private readonly users: UserRepository) {}

  async execute(
    query: GetAuthenticatedUserQuery,
  ): Promise<AuthenticatedUserView> {
    const user = await this.users.findById(query.userId);
    if (!user) {
      throw new NotFoundError('User', query.userId);
    }
    return {
      id: user.id,
      nickname: user.nickname,
      name: user.name,
      email: user.email,
    };
  }
}
