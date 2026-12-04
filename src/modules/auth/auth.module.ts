import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AppConfig } from '../../config/configuration';
import { UsersModule } from '../users/users.module';
import { GetAuthenticatedUserUseCase } from './application/use-cases/get-authenticated-user.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { AccessTokenIssuer } from './domain/access-token-issuer';
import { PasswordHasher } from './domain/password-hasher';
import { BcryptPasswordHasher } from './infra/bcrypt-password-hasher';
import { JwtAccessTokenIssuer } from './infra/jwt-access-token-issuer';
import { JwtStrategy } from './infra/jwt.strategy';
import { AuthController } from './presentation/auth.controller';
import { JwtAuthGuard } from './presentation/jwt-auth.guard';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const { secret, expiresInSeconds } = config.get('jwt', { infer: true });
        return { secret, signOptions: { expiresIn: expiresInSeconds } };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    LoginUseCase,
    GetAuthenticatedUserUseCase,
    JwtStrategy,
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
    { provide: AccessTokenIssuer, useClass: JwtAccessTokenIssuer },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
  exports: [PasswordHasher],
})
export class AuthModule {}
