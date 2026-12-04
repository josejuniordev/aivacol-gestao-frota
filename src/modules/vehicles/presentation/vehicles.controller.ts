import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Page } from '../../../shared/application/pagination';
import {
  Cached,
  InvalidatesCache,
} from '../../../shared/infra/cache/cache.decorators';
import { AuthenticatedUser } from '../../auth/presentation/authenticated-user';
import { CurrentUser } from '../../auth/presentation/current-user.decorator';
import { CreateVehicleCommand } from '../application/commands/create-vehicle.command';
import { DeleteVehicleCommand } from '../application/commands/delete-vehicle.command';
import { UpdateVehicleCommand } from '../application/commands/update-vehicle.command';
import { GetVehicleByIdQuery } from '../application/queries/get-vehicle-by-id.query';
import { ListVehiclesQuery } from '../application/queries/list-vehicles.query';
import { CreateVehicleUseCase } from '../application/use-cases/create-vehicle.use-case';
import { DeleteVehicleUseCase } from '../application/use-cases/delete-vehicle.use-case';
import { GetVehicleByIdUseCase } from '../application/use-cases/get-vehicle-by-id.use-case';
import { ListVehiclesUseCase } from '../application/use-cases/list-vehicles.use-case';
import { UpdateVehicleUseCase } from '../application/use-cases/update-vehicle.use-case';
import { Vehicle } from '../domain/vehicle';
import { ListVehiclesQueryDto } from './list-vehicles-query.dto';
import { VehiclePayloadDto } from './vehicle-payload.dto';

const VEHICLES_CACHE = {
  namespace: 'vehicles',
  ttlConfigKey: 'cache.vehiclesTtlSeconds',
};

@ApiTags('vehicles')
@ApiBearerAuth()
@Controller('vehicles')
export class VehiclesController {
  constructor(
    private readonly createVehicle: CreateVehicleUseCase,
    private readonly updateVehicle: UpdateVehicleUseCase,
    private readonly deleteVehicle: DeleteVehicleUseCase,
    private readonly getVehicleById: GetVehicleByIdUseCase,
    private readonly listVehicles: ListVehiclesUseCase,
  ) {}

  @Post()
  @InvalidatesCache('vehicles')
  create(
    @Body() dto: VehiclePayloadDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Vehicle> {
    return this.createVehicle.execute(
      new CreateVehicleCommand(
        dto.licensePlate,
        dto.chassis,
        dto.renavam,
        dto.year,
        dto.modelId,
        user.nickname,
      ),
    );
  }

  @Put(':id')
  @InvalidatesCache('vehicles')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: VehiclePayloadDto,
  ): Promise<Vehicle> {
    return this.updateVehicle.execute(
      new UpdateVehicleCommand(
        id,
        dto.licensePlate,
        dto.chassis,
        dto.renavam,
        dto.year,
        dto.modelId,
      ),
    );
  }

  @Delete(':id')
  @InvalidatesCache('vehicles')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.deleteVehicle.execute(new DeleteVehicleCommand(id));
  }

  @Get(':id')
  @Cached(VEHICLES_CACHE)
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Vehicle> {
    return this.getVehicleById.execute(new GetVehicleByIdQuery(id));
  }

  @Get()
  @Cached(VEHICLES_CACHE)
  findAll(@Query() dto: ListVehiclesQueryDto): Promise<Page<Vehicle>> {
    return this.listVehicles.execute(
      new ListVehiclesQuery(
        dto.page,
        dto.limit,
        dto.licensePlate,
        dto.modelId,
        dto.brandId,
        dto.year,
      ),
    );
  }
}
