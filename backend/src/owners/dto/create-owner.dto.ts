import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OwnerType } from '@prisma/client';
import { IsEmail, IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateOwnerDto {
  @ApiProperty({ example: 'Иванов Иван Иванович' })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  name: string;

  @ApiProperty({ enum: OwnerType, example: OwnerType.person })
  @IsEnum(OwnerType)
  type: OwnerType;

  @ApiPropertyOptional({ example: 'owner@example.com' })
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @ApiPropertyOptional({ example: '+7-900-000-00-00' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;
}
