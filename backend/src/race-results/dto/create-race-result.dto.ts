import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class CreateRaceResultDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  raceId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  horseId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  jockeyId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  place: number;
}
