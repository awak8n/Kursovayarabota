import { Module } from '@nestjs/common';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { RacesController } from './races.controller';
import { RacesService } from './races.service';

@Module({
  imports: [AuditLogsModule],
  controllers: [RacesController],
  providers: [RacesService],
})
export class RacesModule {}
