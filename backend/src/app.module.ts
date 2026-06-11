import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { AuthModule } from './auth/auth.module';
import { HorsesModule } from './horses/horses.module';
import { JockeysModule } from './jockeys/jockeys.module';
import { OwnersModule } from './owners/owners.module';
import { PrismaModule } from './prisma/prisma.module';
import { RaceResultsModule } from './race-results/race-results.module';
import { RacesModule } from './races/races.module';
import { ReportsModule } from './reports/reports.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: process.env.FRONTEND_DIST_PATH ?? join(process.cwd(), '..', 'frontend', 'dist'),
      exclude: ['/api*'],
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    OwnersModule,
    HorsesModule,
    JockeysModule,
    RacesModule,
    RaceResultsModule,
    ReportsModule,
    AuditLogsModule,
  ],
})
export class AppModule {}
