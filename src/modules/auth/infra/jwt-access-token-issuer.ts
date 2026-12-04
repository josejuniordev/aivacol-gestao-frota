import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AppConfig } from '../../../config/configuration';
import {
  AccessToken,
  AccessTokenIssuer,
  AccessTokenSubject,
} from '../domain/access-token-issuer';

@Injectable()
export class JwtAccessTokenIssuer implements AccessTokenIssuer {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService<AppConfig, true>,
  ) {}

  async issue(subject: AccessTokenSubject): Promise<AccessToken> {
    const accessToken = await this.jwtService.signAsync({
      sub: subject.userId,
      nickname: subject.nickname,
    });
    const { expiresInSeconds } = this.config.get('jwt', { infer: true });
    return { accessToken, tokenType: 'Bearer', expiresIn: expiresInSeconds };
  }
}
