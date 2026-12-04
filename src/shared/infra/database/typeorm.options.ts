import { join } from 'path';
import { DataSourceOptions } from 'typeorm';

export interface DatabaseSettings {
  host: string;
  port: number;
  user: string;
  password: string;
  name: string;
  trustServerCertificate: boolean;
}

export const buildTypeOrmOptions = (
  db: DatabaseSettings,
): DataSourceOptions => ({
  type: 'mssql',
  host: db.host,
  port: db.port,
  username: db.user,
  password: db.password,
  database: db.name,
  synchronize: false,
  entities: [join(__dirname, '../../../**/*.entity.{ts,js}')],
  migrations: [join(__dirname, '../../../database/migrations/*.{ts,js}')],
  options: {
    trustServerCertificate: db.trustServerCertificate,
    encrypt: true,
  },
});
