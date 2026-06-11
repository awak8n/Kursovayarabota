import { ApiProperty } from '@nestjs/swagger';
import { RaceStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class ChangeRaceStatusDto {
  @ApiProperty({ enum: RaceStatus, example: RaceStatus.completed })
  @IsEnum(RaceStatus)
  status: RaceStatus;
}
