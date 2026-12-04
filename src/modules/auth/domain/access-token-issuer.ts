export interface AccessTokenSubject {
  userId: number;
  nickname: string;
}

export interface AccessToken {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
}

export abstract class AccessTokenIssuer {
  abstract issue(subject: AccessTokenSubject): Promise<AccessToken>;
}
