import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RaceStatus, UserRole } from '@prisma/client';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ChangeRaceStatusDto } from './dto/change-race-status.dto';
import { CreateRaceDto } from './dto/create-race.dto';
import { UpdateRaceDto } from './dto/update-race.dto';
import { RacesService } from './races.service';

@ApiTags('Races')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('races')
export class RacesController {
  constructor(private readonly racesService: RacesService) {}

  @Post()
  @Roles(UserRole.admin, UserRole.operator)
  create(@Body() dto: CreateRaceDto, @CurrentUser() user: AuthenticatedUser) {
    return this.racesService.create(dto, user);
  }

  @Get()
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findAll(@Query('status') status?: RaceStatus, @Query('date') date?: string) {
    return this.racesService.findAll({ status, date });
  }

  @Get(':id')
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.racesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.admin, UserRole.operator)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRaceDto, @CurrentUser() user: AuthenticatedUser) {
    return this.racesService.update(id, dto, user);
  }

  @Patch(':id/status')
  @Roles(UserRole.admin, UserRole.operator)
  changeStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: ChangeRaceStatusDto, @CurrentUser() user: AuthenticatedUser) {
    return this.racesService.changeStatus(id, dto, user);
  }

  @Delete(':id')
  @Roles(UserRole.admin, UserRole.operator)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    return this.racesService.remove(id, user);
  }
}
