import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(dto: CreateUserDto, actor: AuthenticatedUser) {
    this.validateOwnerRole(dto.role, dto.ownerId);
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        username: dto.username,
        passwordHash,
        role: dto.role,
        ownerId: dto.role === UserRole.owner ? dto.ownerId : null,
      },
      include: { owner: true },
    });
    await this.auditLogsService.log(actor.id, 'CREATE', 'user', user.id, { username: user.username, role: user.role });
    return this.toPublicUser(user);
  }

  findAll() {
    return this.prisma.user
      .findMany({ orderBy: { id: 'asc' }, include: { owner: true } })
      .then((users) => users.map((user) => this.toPublicUser(user)));
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id }, include: { owner: true } });
    if (!user) {
      throw new NotFoundException('Пользователь не найден.');
    }

    return this.toPublicUser(user);
  }

  async update(id: number, dto: UpdateUserDto, actor: AuthenticatedUser) {
    const current = await this.prisma.user.findUnique({ where: { id } });
    if (!current) {
      throw new NotFoundException('Пользователь не найден.');
    }

    const nextRole = dto.role ?? current.role;
    const nextOwnerId = dto.ownerId === undefined ? current.ownerId : dto.ownerId;
    this.validateOwnerRole(nextRole, nextOwnerId);

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.username !== undefined ? { username: dto.username } : {}),
        ...(dto.password !== undefined ? { passwordHash: await bcrypt.hash(dto.password, 10) } : {}),
        ...(dto.role !== undefined ? { role: dto.role } : {}),
        ownerId: nextRole === UserRole.owner ? nextOwnerId : null,
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
      include: { owner: true },
    });
    await this.auditLogsService.log(actor.id, 'UPDATE', 'user', id, { username: user.username, role: user.role });
    return this.toPublicUser(user);
  }

  async deactivate(id: number, actor: AuthenticatedUser) {
    const user = await this.prisma.user.update({
      where: { id },
      data: { isActive: false },
      include: { owner: true },
    });
    await this.auditLogsService.log(actor.id, 'DEACTIVATE', 'user', id, { username: user.username });
    return this.toPublicUser(user);
  }

  private validateOwnerRole(role: UserRole, ownerId?: number | null) {
    if (role === UserRole.owner && !ownerId) {
      throw new BadRequestException('Пользователь с ролью owner должен иметь ownerId.');
    }

    if (role !== UserRole.owner && ownerId) {
      throw new BadRequestException('Пользователь не-owner не должен иметь ownerId.');
    }
  }

  private toPublicUser<T extends { passwordHash: string }>(user: T) {
    const { passwordHash: _passwordHash, ...safeUser } = user;
    return safeUser;
  }
}
