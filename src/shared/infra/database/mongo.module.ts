import { Global, Inject, Module, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongoClient } from 'mongodb';
import { AppConfig } from '../../../config/configuration';

export const MONGO_CLIENT = Symbol('MONGO_CLIENT');
export const MONGO_DATABASE = Symbol('MONGO_DATABASE');

@Global()
@Module({
  providers: [
    {
      provide: MONGO_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) =>
        new MongoClient(config.get('mongo', { infer: true }).uri, {
          serverSelectionTimeoutMS: 5000,
        }),
    },
    {
      provide: MONGO_DATABASE,
      inject: [MONGO_CLIENT, ConfigService],
      useFactory: (
        client: MongoClient,
        config: ConfigService<AppConfig, true>,
      ) => client.db(config.get('mongo', { infer: true }).databaseName),
    },
  ],
  exports: [MONGO_DATABASE],
})
export class MongoModule implements OnApplicationShutdown {
  constructor(@Inject(MONGO_CLIENT) private readonly client: MongoClient) {}

  async onApplicationShutdown(): Promise<void> {
    await this.client.close();
  }
}
