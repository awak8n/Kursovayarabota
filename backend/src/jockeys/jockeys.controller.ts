import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateJockeyDto } from './dto/create-jockey.dto';
import { UpdateJockeyDto } from './dto/update-jockey.dto';
import { JockeysService } from './jockeys.service';

@ApiTags('Jockeys')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('jockeys')
export class JockeysController {
  constructor(private readonly jockeysService: JockeysService) {}

  @Post()
  @Roles(UserRole.admin, UserRole.operator)
  create(@Body() dto: CreateJockeyDto, @CurrentUser() user: AuthenticatedUser) {
    return this.jockeysService.create(dto, user);
  }

  @Get()
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findAll(@Query('isActive') isActive?: string) {
    return this.jockeysService.findAll(isActive === undefined ? undefined : isActive === 'true');
  }

  @Get(':id')
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.jockeysService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.admin, UserRole.operator)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateJockeyDto, @CurrentUser() user: AuthenticatedUser) {
    return this.jockeysService.update(id, dto, user);
  }

  @Patch(':id/deactivate')
  @Roles(UserRole.admin, UserRole.operator)
  deactivate(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    return this.jockeysService.deactivate(id, user);
  }

  @Patch(':id/activate')
  @Roles(UserRole.admin, UserRole.operator)
  activate(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    return this.jockeysService.activate(id, user);
  }
}
