import { Module } from '@nestjs/common';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { HorsesController } from './horses.controller';
import { HorsesService } from './horses.service';

@Module({
  imports: [AuditLogsModule],
  controllers: [HorsesController],
  providers: [HorsesService],
})
export class HorsesModule {}
