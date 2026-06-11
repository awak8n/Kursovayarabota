import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateHorseDto } from './dto/create-horse.dto';
import { UpdateHorseDto } from './dto/update-horse.dto';
import { HorsesService } from './horses.service';

@ApiTags('Horses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('horses')
export class HorsesController {
  constructor(private readonly horsesService: HorsesService) {}

  @Post()
  @Roles(UserRole.admin, UserRole.operator, UserRole.owner)
  create(@Body() dto: CreateHorseDto, @CurrentUser() user: AuthenticatedUser) {
    return this.horsesService.create(dto, user);
  }

  @Get()
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('ownerId') ownerId?: string,
    @Query('isActive') isActive?: string,
  ) {
    return this.horsesService.findAll(user, {
      ownerId: ownerId ? Number(ownerId) : undefined,
      isActive: isActive === undefined ? undefined : isActive === 'true',
    });
  }

  @Get('owner/:ownerId')
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findByOwner(@Param('ownerId', ParseIntPipe) ownerId: number, @CurrentUser() user: AuthenticatedUser) {
    return this.horsesService.findByOwner(ownerId, user);
  }

  @Get(':id')
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    return this.horsesService.findOne(id, user);
  }

  @Patch(':id')
  @Roles(UserRole.admin, UserRole.operator, UserRole.owner)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateHorseDto, @CurrentUser() user: AuthenticatedUser) {
    return this.horsesService.update(id, dto, user);
  }

  @Patch(':id/soft-delete')
  @Roles(UserRole.admin, UserRole.operator, UserRole.owner)
  softDelete(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    return this.horsesService.softDelete(id, user);
  }

  @Patch(':id/restore')
  @Roles(UserRole.admin, UserRole.operator, UserRole.owner)
  restore(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    return this.horsesService.restore(id, user);
  }
}
