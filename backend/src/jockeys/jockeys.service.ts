import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJockeyDto } from './dto/create-jockey.dto';
import { UpdateJockeyDto } from './dto/update-jockey.dto';

@Injectable()
export class JockeysService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(dto: CreateJockeyDto, user: AuthenticatedUser) {
    const jockey = await this.prisma.jockey.create({ data: dto });
    await this.auditLogsService.log(user.id, 'CREATE', 'jockey', jockey.id, dto);
    return jockey;
  }

  findAll(isActive?: boolean) {
    return this.prisma.jockey.findMany({
      where: isActive === undefined ? undefined : { isActive },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const jockey = await this.prisma.jockey.findUnique({
      where: { id },
      include: {
        raceResults: {
          include: { race: true, horse: true },
          orderBy: [{ race: { raceDate: 'desc' } }, { place: 'asc' }],
        },
      },
    });

    if (!jockey) {
      throw new NotFoundException('Жокей не найден.');
    }

    return jockey;
  }

  async update(id: number, dto: UpdateJockeyDto, user: AuthenticatedUser) {
    await this.findOne(id);
    const jockey = await this.prisma.jockey.update({ where: { id }, data: dto });
    await this.auditLogsService.log(user.id, 'UPDATE', 'jockey', id, dto);
    return jockey;
  }

  async deactivate(id: number, user: AuthenticatedUser) {
    await this.findOne(id);
    const jockey = await this.prisma.jockey.update({ where: { id }, data: { isActive: false } });
    await this.auditLogsService.log(user.id, 'DEACTIVATE', 'jockey', id, { fullName: jockey.fullName });
    return jockey;
  }

  async activate(id: number, user: AuthenticatedUser) {
    await this.findOne(id);
    const jockey = await this.prisma.jockey.update({ where: { id }, data: { isActive: true } });
    await this.auditLogsService.log(user.id, 'ACTIVATE', 'jockey', id, { fullName: jockey.fullName });
    return jockey;
  }
}
