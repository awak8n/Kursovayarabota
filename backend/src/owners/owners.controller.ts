import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { CreateOwnerDto } from './dto/create-owner.dto';
import { UpdateOwnerDto } from './dto/update-owner.dto';
import { OwnersService } from './owners.service';

@ApiTags('Owners')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('owners')
export class OwnersController {
  constructor(private readonly ownersService: OwnersService) {}

  @Post()
  @Roles(UserRole.admin, UserRole.operator)
  create(@Body() dto: CreateOwnerDto, @CurrentUser() user: AuthenticatedUser) {
    return this.ownersService.create(dto, user);
  }

  @Get()
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.ownersService.findAll(user);
  }

  @Get(':id')
  @Roles(UserRole.admin, UserRole.operator, UserRole.viewer, UserRole.owner)
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    return this.ownersService.findOne(id, user);
  }

  @Patch(':id')
  @Roles(UserRole.admin, UserRole.operator)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOwnerDto, @CurrentUser() user: AuthenticatedUser) {
    return this.ownersService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(UserRole.admin, UserRole.operator)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    return this.ownersService.remove(id, user);
  }
}
