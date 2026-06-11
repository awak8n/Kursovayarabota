import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHorseDto } from './dto/create-horse.dto';
import { UpdateHorseDto } from './dto/update-horse.dto';

interface HorseFilters {
  ownerId?: number;
  isActive?: boolean;
}

@Injectable()
export class HorsesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(dto: CreateHorseDto, user: AuthenticatedUser) {
    this.ensureOwnerMutationScope(dto.ownerId, user);
    const horse = await this.prisma.horse.create({
      data: dto,
      include: { owner: true },
    });
    await this.auditLogsService.log(user.id, 'CREATE', 'horse', horse.id, dto);
    return horse;
  }

  findAll(user: AuthenticatedUser, filters: HorseFilters = {}) {
    const ownerFilter = user.role === UserRole.owner ? user.ownerId ?? -1 : filters.ownerId;
    return this.prisma.horse.findMany({
      where: {
        ...(ownerFilter ? { ownerId: ownerFilter } : {}),
        ...(filters.isActive === undefined ? {} : { isActive: filters.isActive }),
      },
      orderBy: { id: 'asc' },
      include: { owner: true },
    });
  }

  async findOne(id: number, user: AuthenticatedUser) {
    const horse = await this.prisma.horse.findUnique({
      where: { id },
      include: {
        owner: true,
        raceResults: {
          include: { race: true, jockey: true },
          orderBy: [{ race: { raceDate: 'desc' } }, { place: 'asc' }],
        },
      },
    });

    if (!horse) {
      throw new NotFoundException('Лошадь не найдена.');
    }

    this.ensureOwnerReadScope(horse.ownerId, user);
    return horse;
  }

  findByOwner(ownerId: number, user: AuthenticatedUser) {
    this.ensureOwnerReadScope(ownerId, user);
    return this.findAll(user, { ownerId });
  }

  async update(id: number, dto: UpdateHorseDto, user: AuthenticatedUser) {
    const horse = await this.findOne(id, user);
    this.ensureOwnerMutationScope(dto.ownerId ?? horse.ownerId, user);
    const updated = await this.prisma.horse.update({
      where: { id },
      data: dto,
      include: { owner: true },
    });
    await this.auditLogsService.log(user.id, 'UPDATE', 'horse', id, dto);
    return updated;
  }

  async softDelete(id: number, user: AuthenticatedUser) {
    const horse = await this.findOne(id, user);
    this.ensureOwnerMutationScope(horse.ownerId, user);
    const updated = await this.prisma.horse.update({
      where: { id },
      data: { isActive: false, deletedAt: new Date() },
      include: { owner: true },
    });
    await this.auditLogsService.log(user.id, 'SOFT_DELETE', 'horse', id, { nickname: horse.nickname });
    return updated;
  }

  async restore(id: number, user: AuthenticatedUser) {
    const horse = await this.findOne(id, user);
    this.ensureOwnerMutationScope(horse.ownerId, user);
    const updated = await this.prisma.horse.update({
      where: { id },
      data: { isActive: true, deletedAt: null },
      include: { owner: true },
    });
    await this.auditLogsService.log(user.id, 'RESTORE', 'horse', id, { nickname: horse.nickname });
    return updated;
  }

  private ensureOwnerReadScope(ownerId: number, user: AuthenticatedUser) {
    if (user.role === UserRole.owner && user.ownerId !== ownerId) {
      throw new ForbiddenException('Владелец может видеть только своих лошадей.');
    }
  }

  private ensureOwnerMutationScope(ownerId: number, user: AuthenticatedUser) {
    if (user.role === UserRole.owner && user.ownerId !== ownerId) {
      throw new ForbiddenException('Владелец может менять только своих лошадей.');
    }
  }
}
