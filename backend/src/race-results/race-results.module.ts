import { Module } from '@nestjs/common';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { RaceResultsController } from './race-results.controller';
import { RaceResultsService } from './race-results.service';

@Module({
  imports: [AuditLogsModule],
  controllers: [RaceResultsController],
  providers: [RaceResultsService],
  exports: [RaceResultsService],
})
export class RaceResultsModule {}
