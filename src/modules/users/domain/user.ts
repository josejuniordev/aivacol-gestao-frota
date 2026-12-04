export interface User {
  id: number;
  nickname: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
  createdById: number | null;
}
