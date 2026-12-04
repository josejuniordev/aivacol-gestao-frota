import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModelsModule } from '../models/models.module';
import { VehicleDataValidator } from './application/vehicle-data-validator';
import { CreateVehicleUseCase } from './application/use-cases/create-vehicle.use-case';
import { DeleteVehicleUseCase } from './application/use-cases/delete-vehicle.use-case';
import { GetVehicleByIdUseCase } from './application/use-cases/get-vehicle-by-id.use-case';
import { ListVehiclesUseCase } from './application/use-cases/list-vehicles.use-case';
import { UpdateVehicleUseCase } from './application/use-cases/update-vehicle.use-case';
import { VehicleRepository } from './domain/vehicle.repository';
import { TypeOrmVehicleRepository } from './infra/typeorm-vehicle.repository';
import { VehicleEntity } from './infra/vehicle.entity';
import { VehiclesController } from './presentation/vehicles.controller';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleEntity]), ModelsModule],
  controllers: [VehiclesController],
  providers: [
    VehicleDataValidator,
    CreateVehicleUseCase,
    UpdateVehicleUseCase,
    DeleteVehicleUseCase,
    GetVehicleByIdUseCase,
    ListVehiclesUseCase,
    { provide: VehicleRepository, useClass: TypeOrmVehicleRepository },
  ],
})
export class VehiclesModule {}
