import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandsModule } from '../brands/brands.module';
import { CreateModelUseCase } from './application/use-cases/create-model.use-case';
import { DeleteModelUseCase } from './application/use-cases/delete-model.use-case';
import { GetModelByIdUseCase } from './application/use-cases/get-model-by-id.use-case';
import { ListModelsUseCase } from './application/use-cases/list-models.use-case';
import { UpdateModelUseCase } from './application/use-cases/update-model.use-case';
import { ModelRepository } from './domain/model.repository';
import { ModelEntity } from './infra/model.entity';
import { TypeOrmModelRepository } from './infra/typeorm-model.repository';
import { ModelsController } from './presentation/models.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ModelEntity]), BrandsModule],
  controllers: [ModelsController],
  providers: [
    CreateModelUseCase,
    UpdateModelUseCase,
    DeleteModelUseCase,
    GetModelByIdUseCase,
    ListModelsUseCase,
    { provide: ModelRepository, useClass: TypeOrmModelRepository },
  ],
  exports: [ModelRepository],
})
export class ModelsModule {}
