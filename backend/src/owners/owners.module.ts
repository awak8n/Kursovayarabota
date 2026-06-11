import { Module } from '@nestjs/common';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { OwnersController } from './owners.controller';
import { OwnersService } from './owners.service';

@Module({
  imports: [AuditLogsModule],
  controllers: [OwnersController],
  providers: [OwnersService],
})
export class OwnersModule {}
