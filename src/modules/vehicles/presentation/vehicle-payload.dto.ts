import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class VehiclePayloadDto {
  @ApiProperty({
    example: 'ABC1D23',
    description: 'Old (ABC1234) or Mercosul (ABC1D23) format',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  licensePlate: string;

  @ApiProperty({
    example: '9BGKS48U0RG123456',
    description: '17 characters, without I, O and Q',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(25)
  chassis: string;

  @ApiProperty({
    example: '12345678900',
    description: '11 digits with check digit',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(15)
  renavam: string;

  @ApiProperty({ example: 2024 })
  @Type(() => Number)
  @IsInt()
  year: number;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  modelId: number;
}
