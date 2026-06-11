import { Controller, Get, Header, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('prize-winners')
  prizeWinners(@Query('date') date: string, @CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.prizeWinners(date, user);
  }

  @Get('prize-winners/export/csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="prize-winners.csv"')
  prizeWinnersCsv(@Query('date') date: string, @CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.prizeWinnersCsv(date, user);
  }

  @Get('horse-races/:horseId')
  horseRaces(@Param('horseId', ParseIntPipe) horseId: number, @CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.horseRaces(horseId, user);
  }

  @Get('jockey-races/:jockeyId')
  jockeyRaces(@Param('jockeyId', ParseIntPipe) jockeyId: number, @CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.jockeyRaces(jockeyId, user);
  }

  @Get('top-horses')
  topHorses(@CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.topHorses(user);
  }

  @Get('top-horses/export/csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="top-horses.csv"')
  topHorsesCsv(@CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.topHorsesCsv(user);
  }

  @Get('top-jockeys')
  topJockeys(@CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.topJockeys(user);
  }

  @Get('top-jockeys/export/csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="top-jockeys.csv"')
  topJockeysCsv(@CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.topJockeysCsv(user);
  }

  @Get('popular-hippodromes')
  popularHippodromes() {
    return this.reportsService.popularHippodromes();
  }

  @Get('owner-statistics/:ownerId/export/csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="owner-statistics.csv"')
  ownerStatisticsCsv(@Param('ownerId', ParseIntPipe) ownerId: number, @CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.ownerStatisticsCsv(ownerId, user);
  }

  @Get('owner-statistics/:ownerId')
  ownerStatistics(@Param('ownerId', ParseIntPipe) ownerId: number, @CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.ownerStatistics(ownerId, user);
  }

  @Get('dashboard')
  dashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.reportsService.dashboard(user);
  }

  @Get('races-period')
  racesPeriod(@Query('dateFrom') dateFrom: string, @Query('dateTo') dateTo: string) {
    return this.reportsService.racesPeriod(dateFrom, dateTo);
  }
}
