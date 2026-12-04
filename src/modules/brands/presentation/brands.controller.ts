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
import { CreateBrandCommand } from '../application/commands/create-brand.command';
import { DeleteBrandCommand } from '../application/commands/delete-brand.command';
import { UpdateBrandCommand } from '../application/commands/update-brand.command';
import { GetBrandByIdQuery } from '../application/queries/get-brand-by-id.query';
import { ListBrandsQuery } from '../application/queries/list-brands.query';
import { CreateBrandUseCase } from '../application/use-cases/create-brand.use-case';
import { DeleteBrandUseCase } from '../application/use-cases/delete-brand.use-case';
import { GetBrandByIdUseCase } from '../application/use-cases/get-brand-by-id.use-case';
import { ListBrandsUseCase } from '../application/use-cases/list-brands.use-case';
import { UpdateBrandUseCase } from '../application/use-cases/update-brand.use-case';
import { Brand } from '../domain/brand';
import { CreateBrandDto } from './create-brand.dto';
import { ListBrandsQueryDto } from './list-brands-query.dto';
import { UpdateBrandDto } from './update-brand.dto';

@ApiTags('brands')
@ApiBearerAuth()
@Controller('brands')
export class BrandsController {
  constructor(
    private readonly createBrand: CreateBrandUseCase,
    private readonly updateBrand: UpdateBrandUseCase,
    private readonly deleteBrand: DeleteBrandUseCase,
    private readonly getBrandById: GetBrandByIdUseCase,
    private readonly listBrands: ListBrandsUseCase,
  ) {}

  @Post()
  create(
    @Body() dto: CreateBrandDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Brand> {
    return this.createBrand.execute(
      new CreateBrandCommand(dto.name, user.nickname),
    );
  }

  @Put(':id')
  @InvalidatesCache('vehicles')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBrandDto,
  ): Promise<Brand> {
    return this.updateBrand.execute(new UpdateBrandCommand(id, dto.name));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.deleteBrand.execute(new DeleteBrandCommand(id));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Brand> {
    return this.getBrandById.execute(new GetBrandByIdQuery(id));
  }

  @Get()
  findAll(@Query() dto: ListBrandsQueryDto): Promise<Page<Brand>> {
    return this.listBrands.execute(
      new ListBrandsQuery(dto.page, dto.limit, dto.name),
    );
  }
}
