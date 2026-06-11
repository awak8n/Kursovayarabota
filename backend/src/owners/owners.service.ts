import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOwnerDto } from './dto/create-owner.dto';
import { UpdateOwnerDto } from './dto/update-owner.dto';

@Injectable()
export class OwnersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  create(dto: CreateOwnerDto, user: AuthenticatedUser) {
    return this.prisma.owner
      .create({ data: dto })
      .then(async (owner) => {
        await this.auditLogsService.log(user.id, 'CREATE', 'owner', owner.id, dto);
        return owner;
      });
  }

  findAll(user: AuthenticatedUser) {
    return this.prisma.owner.findMany({
      where: user.role === UserRole.owner ? { id: user.ownerId ?? -1 } : undefined,
      orderBy: { id: 'asc' },
      include: { horses: true },
    });
  }

  async findOne(id: number, user: AuthenticatedUser) {
    this.ensureOwnerCanAccess(id, user);
    const owner = await this.prisma.owner.findUnique({
      where: { id },
      include: { horses: true, users: { select: { id: true, username: true, role: true, isActive: true } } },
    });

    if (!owner) {
      throw new NotFoundException('Владелец не найден.');
    }

    return owner;
  }

  async update(id: number, dto: UpdateOwnerDto, user: AuthenticatedUser) {
    await this.findOne(id, user);
    const owner = await this.prisma.owner.update({ where: { id }, data: dto });
    await this.auditLogsService.log(user.id, 'UPDATE', 'owner', owner.id, dto);
    return owner;
  }

  async remove(id: number, user: AuthenticatedUser) {
    await this.findOne(id, user);
    const [horsesCount, usersCount] = await Promise.all([
      this.prisma.horse.count({ where: { ownerId: id } }),
      this.prisma.user.count({ where: { ownerId: id } }),
    ]);

    if (horsesCount > 0 || usersCount > 0) {
      throw new BadRequestException('Нельзя удалить владельца, у которого есть лошади или пользователи.');
    }

    const owner = await this.prisma.owner.delete({ where: { id } });
    await this.auditLogsService.log(user.id, 'DELETE', 'owner', owner.id, { name: owner.name });
    return owner;
  }

  private ensureOwnerCanAccess(ownerId: number, user: AuthenticatedUser) {
    if (user.role === UserRole.owner && user.ownerId !== ownerId) {
      throw new ForbiddenException('Владелец может просматривать только свои данные.');
    }
  }
}
