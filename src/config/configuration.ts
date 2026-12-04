export interface AppConfig {
  env: string;
  port: number;
  database: {
    host: string;
    port: number;
    user: string;
    password: string;
    name: string;
    trustServerCertificate: boolean;
  };
  jwt: {
    secret: string;
    expiresInSeconds: number;
  };
  redis: {
    host: string;
    port: number;
  };
  cache: {
    vehiclesTtlSeconds: number;
  };
  rabbitmq: {
    url: string;
  };
  mongo: {
    uri: string;
    databaseName: string;
  };
}

export const configuration = (): AppConfig => ({
  env: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  database: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 1433),
    user: process.env.DB_USER as string,
    password: process.env.DB_PASSWORD as string,
    name: process.env.DB_NAME as string,
    trustServerCertificate:
      (process.env.DB_TRUST_SERVER_CERTIFICATE ?? 'true') === 'true',
  },
  jwt: {
    secret: process.env.JWT_SECRET as string,
    expiresInSeconds: Number(process.env.JWT_EXPIRES_IN_SECONDS ?? 3600),
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: Number(process.env.REDIS_PORT ?? 6379),
  },
  cache: {
    vehiclesTtlSeconds: Number(process.env.CACHE_VEHICLES_TTL ?? 60),
  },
  rabbitmq: {
    url: process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672',
  },
  mongo: {
    uri:
      process.env.MONGO_URI ??
      'mongodb://fleet:fleet-mongo-dev@localhost:27017/?authSource=admin',
    databaseName: process.env.MONGO_DB_NAME ?? 'fleet_audit',
  },
});
