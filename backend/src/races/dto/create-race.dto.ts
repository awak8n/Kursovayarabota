import { ApiProperty } from '@nestjs/swagger';
import { RaceStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, Matches, MaxLength, Min, MinLength } from 'class-validator';

export class CreateRaceDto {
  @ApiProperty({ example: 'Весенний кубок' })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title: string;

  @ApiProperty({ example: 'Центральный ипподром' })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  hippodrome: string;

  @ApiProperty({ example: '2026-06-15' })
  @IsDateString()
  raceDate: string;

  @ApiProperty({ example: '14:00' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
  raceTime: string;

  @ApiProperty({ example: 120000 })
  @IsNumber()
  @Min(0)
  prizeAmount: number;

  @ApiProperty({ enum: RaceStatus, example: RaceStatus.planned })
  @IsOptional()
  @IsEnum(RaceStatus)
  status?: RaceStatus;
}
