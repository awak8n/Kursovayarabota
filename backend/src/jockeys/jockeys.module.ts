import { Module } from '@nestjs/common';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { JockeysController } from './jockeys.controller';
import { JockeysService } from './jockeys.service';

@Module({
  imports: [AuditLogsModule],
  controllers: [JockeysController],
  providers: [JockeysService],
})
export class JockeysModule {}
