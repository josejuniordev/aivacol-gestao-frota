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
import { InvalidatesCache } from '../../../shared/infra/cache/cache.decorators';
import { AuthenticatedUser } from '../../auth/presentation/authenticated-user';
import { CurrentUser } from '../../auth/presentation/current-user.decorator';
import { CreateModelCommand } from '../application/commands/create-model.command';
import { DeleteModelCommand } from '../application/commands/delete-model.command';
import { UpdateModelCommand } from '../application/commands/update-model.command';
import { GetModelByIdQuery } from '../application/queries/get-model-by-id.query';
import { ListModelsQuery } from '../application/queries/list-models.query';
import { CreateModelUseCase } from '../application/use-cases/create-model.use-case';
import { DeleteModelUseCase } from '../application/use-cases/delete-model.use-case';
import { GetModelByIdUseCase } from '../application/use-cases/get-model-by-id.use-case';
import { ListModelsUseCase } from '../application/use-cases/list-models.use-case';
import { UpdateModelUseCase } from '../application/use-cases/update-model.use-case';
import { Model } from '../domain/model';
import { ListModelsQueryDto } from './list-models-query.dto';
import { ModelPayloadDto } from './model-payload.dto';

@ApiTags('models')
@ApiBearerAuth()
@Controller('models')
export class ModelsController {
  constructor(
    private readonly createModel: CreateModelUseCase,
    private readonly updateModel: UpdateModelUseCase,
    private readonly deleteModel: DeleteModelUseCase,
    private readonly getModelById: GetModelByIdUseCase,
    private readonly listModels: ListModelsUseCase,
  ) {}

  @Post()
  create(
    @Body() dto: ModelPayloadDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Model> {
    return this.createModel.execute(
      new CreateModelCommand(dto.name, dto.brandId, user.nickname),
    );
  }

  @Put(':id')
  @InvalidatesCache('vehicles')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ModelPayloadDto,
  ): Promise<Model> {
    return this.updateModel.execute(
      new UpdateModelCommand(id, dto.name, dto.brandId),
    );
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.deleteModel.execute(new DeleteModelCommand(id));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Model> {
    return this.getModelById.execute(new GetModelByIdQuery(id));
  }

  @Get()
  findAll(@Query() dto: ListModelsQueryDto): Promise<Page<Model>> {
    return this.listModels.execute(
      new ListModelsQuery(dto.page, dto.limit, dto.name, dto.brandId),
    );
  }
}
