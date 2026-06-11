import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, Min } from 'class-validator';

export class UpdateRaceResultDto {
  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsInt()
  jockeyId?: number;

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @IsInt()
  @Min(1)
  place?: number;
}
