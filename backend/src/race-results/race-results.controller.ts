import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateRaceResultDto } from './dto/create-race-result.dto';
import { UpdateRaceResultDto } from './dto/update-race-result.dto';
import { RaceResultsService } from './race-results.service';

@ApiTags('Race Results')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('race-results')
export class RaceResultsController {
  constructor(private readonly raceResultsService: RaceResultsService) {}

  @Post()
  @Roles(UserRole.admin, UserRole.operator)
  create(@Body() dto: CreateRaceResultDto, @CurrentUser() user: AuthenticatedUser) {
    return this.raceResultsService.create(dto, user);
  }

  @Get()
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findAll(@CurrentUser() user: AuthenticatedUser, @Query('raceId') raceId?: string) {
    return this.raceResultsService.findAll(user, raceId ? Number(raceId) : undefined);
  }

  @Get('race/:raceId')
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findByRace(@Param('raceId', ParseIntPipe) raceId: number, @CurrentUser() user: AuthenticatedUser) {
    return this.raceResultsService.findByRace(raceId, user);
  }

  @Get(':raceId/:horseId')
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findOne(
    @Param('raceId', ParseIntPipe) raceId: number,
    @Param('horseId', ParseIntPipe) horseId: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.raceResultsService.findOne(raceId, horseId, user);
  }

  @Patch(':raceId/:horseId')
  @Roles(UserRole.admin)
  update(
    @Param('raceId', ParseIntPipe) raceId: number,
    @Param('horseId', ParseIntPipe) horseId: number,
    @Body() dto: UpdateRaceResultDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.raceResultsService.update(raceId, horseId, dto, user);
  }

  @Delete(':raceId/:horseId')
  @Roles(UserRole.admin)
  remove(
    @Param('raceId', ParseIntPipe) raceId: number,
    @Param('horseId', ParseIntPipe) horseId: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.raceResultsService.remove(raceId, horseId, user);
  }
}
