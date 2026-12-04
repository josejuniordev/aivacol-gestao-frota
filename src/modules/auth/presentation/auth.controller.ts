import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { LoginCommand } from '../application/commands/login.command';
import { GetAuthenticatedUserQuery } from '../application/queries/get-authenticated-user.query';
import {
  AuthenticatedUserView,
  GetAuthenticatedUserUseCase,
} from '../application/use-cases/get-authenticated-user.use-case';
import { LoginUseCase } from '../application/use-cases/login.use-case';
import { AccessToken } from '../domain/access-token-issuer';
import { AuthenticatedUser } from './authenticated-user';
import { CurrentUser } from './current-user.decorator';
import { LoginDto } from './login.dto';
import { Public } from './public.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly getAuthenticatedUserUseCase: GetAuthenticatedUserUseCase,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto): Promise<AccessToken> {
    return this.loginUseCase.execute(
      new LoginCommand(dto.nickname, dto.password),
    );
  }

  @ApiBearerAuth()
  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser): Promise<AuthenticatedUserView> {
    return this.getAuthenticatedUserUseCase.execute(
      new GetAuthenticatedUserQuery(user.id),
    );
  }
}
