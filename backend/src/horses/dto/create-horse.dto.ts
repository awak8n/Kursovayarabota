import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateHorseDto {
  @ApiProperty({ example: 'Гром' })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  nickname: string;

  @ApiProperty({ example: 'Вороная' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  color: string;

  @ApiProperty({ example: 5 })
  @IsInt()
  @Min(1)
  @Max(49)
  age: number;

  @ApiPropertyOptional({ example: 'Казань' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  birthPlace?: string;

  @ApiPropertyOptional({ example: 'Центральная конюшня' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  stableLocation?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  ownerId: number;
}
