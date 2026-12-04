export interface AccessTokenSubject {
  userId: number;
  nickname: string;
}

export interface AccessToken {
  accessToken: string;
  expiresIn: string;
}

export abstract class AccessTokenIssuer {
  abstract issue(subject: AccessTokenSubject): Promise<AccessToken>;
}
