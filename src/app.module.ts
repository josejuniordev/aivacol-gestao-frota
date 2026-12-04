import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfig, configuration } from './config/configuration';
import { envValidationSchema } from './config/env.validation';
import { BrandsModule } from './modules/brands/brands.module';
import { ModelsModule } from './modules/models/models.module';
import { VehiclesModule } from './modules/vehicles/vehicles.module';
import { CacheModule } from './shared/infra/cache/cache.module';
import { AuditModule } from './modules/audit/audit.module';
import { RabbitMqModule } from './shared/infra/messaging/rabbitmq.module';
import { MongoModule } from './shared/infra/database/mongo.module';
import { AuthModule } from './modules/auth/auth.module';
import { HealthController } from './health/health.controller';
import { buildTypeOrmOptions } from './shared/infra/database/typeorm.options';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema: envValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) =>
        buildTypeOrmOptions(config.get('database', { infer: true })),
    }),
    CacheModule,
    RabbitMqModule,
    MongoModule,
    AuditModule,
    AuthModule,
    BrandsModule,
    ModelsModule,
    VehiclesModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
