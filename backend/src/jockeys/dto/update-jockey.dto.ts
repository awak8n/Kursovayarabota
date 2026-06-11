import { PartialType } from '@nestjs/swagger';
import { CreateJockeyDto } from './create-jockey.dto';

export class UpdateJockeyDto extends PartialType(CreateJockeyDto) {}
