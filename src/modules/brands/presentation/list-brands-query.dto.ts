import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../shared/presentation/pagination-query.dto';

export class ListBrandsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Partial match on the brand name' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;
}
