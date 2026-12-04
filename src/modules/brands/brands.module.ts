import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateBrandUseCase } from './application/use-cases/create-brand.use-case';
import { DeleteBrandUseCase } from './application/use-cases/delete-brand.use-case';
import { GetBrandByIdUseCase } from './application/use-cases/get-brand-by-id.use-case';
import { ListBrandsUseCase } from './application/use-cases/list-brands.use-case';
import { UpdateBrandUseCase } from './application/use-cases/update-brand.use-case';
import { BrandRepository } from './domain/brand.repository';
import { BrandEntity } from './infra/brand.entity';
import { TypeOrmBrandRepository } from './infra/typeorm-brand.repository';
import { BrandsController } from './presentation/brands.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BrandEntity])],
  controllers: [BrandsController],
  providers: [
    CreateBrandUseCase,
    UpdateBrandUseCase,
    DeleteBrandUseCase,
    GetBrandByIdUseCase,
    ListBrandsUseCase,
    { provide: BrandRepository, useClass: TypeOrmBrandRepository },
  ],
  exports: [BrandRepository],
})
export class BrandsModule {}
