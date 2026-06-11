import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateJockeyDto {
  @ApiProperty({ example: 'Смирнов Павел Андреевич' })
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  fullName: string;

  @ApiProperty({ example: 29 })
  @IsInt()
  @Min(1)
  @Max(99)
  age: number;
}
