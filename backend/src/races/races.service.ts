import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, RaceStatus } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { parseDateOnly, parseTimeOnly } from '../common/utils/date.util';
import { PrismaService } from '../prisma/prisma.service';
import { ChangeRaceStatusDto } from './dto/change-race-status.dto';
import { CreateRaceDto } from './dto/create-race.dto';
import { UpdateRaceDto } from './dto/update-race.dto';

interface RaceFilters {
  status?: RaceStatus;
  date?: string;
}

@Injectable()
export class RacesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(dto: CreateRaceDto, user: AuthenticatedUser) {
    const race = await this.prisma.race.create({ data: this.toRaceData(dto) as Prisma.RaceUncheckedCreateInput });
    await this.auditLogsService.log(user.id, 'CREATE', 'race', race.id, dto as unknown as Prisma.InputJsonValue);
    return race;
  }

  findAll(filters: RaceFilters = {}) {
    return this.prisma.race.findMany({
      where: {
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.date ? { raceDate: parseDateOnly(filters.date) } : {}),
      },
      orderBy: [{ raceDate: 'desc' }, { raceTime: 'asc' }],
      include: { results: true },
    });
  }

  async findOne(id: number) {
    const race = await this.prisma.race.findUnique({
      where: { id },
      include: {
        results: {
          include: { horse: { include: { owner: true } }, jockey: true },
          orderBy: { place: 'asc' },
        },
      },
    });

    if (!race) {
      throw new NotFoundException('Скачка не найдена.');
    }

    return race;
  }

  async update(id: number, dto: UpdateRaceDto, user: AuthenticatedUser) {
    await this.findOne(id);
    const race = await this.prisma.race.update({
      where: { id },
      data: this.toRaceData(dto) as Prisma.RaceUncheckedUpdateInput,
    });
    await this.auditLogsService.log(user.id, 'UPDATE', 'race', id, dto as unknown as Prisma.InputJsonValue);
    return race;
  }

  async changeStatus(id: number, dto: ChangeRaceStatusDto, user: AuthenticatedUser) {
    await this.findOne(id);
    const race = await this.prisma.race.update({ where: { id }, data: { status: dto.status } });
    await this.auditLogsService.log(user.id, 'CHANGE_STATUS', 'race', id, { status: dto.status });
    return race;
  }

  async remove(id: number, user: AuthenticatedUser) {
    await this.findOne(id);
    const resultsCount = await this.prisma.raceResult.count({ where: { raceId: id } });
    if (resultsCount > 0) {
      throw new BadRequestException('Нельзя удалить скачку, для которой уже есть результаты.');
    }

    const race = await this.prisma.race.delete({ where: { id } });
    await this.auditLogsService.log(user.id, 'DELETE', 'race', id, { title: race.title });
    return race;
  }

  private toRaceData(dto: Partial<CreateRaceDto>): Prisma.RaceUncheckedCreateInput | Prisma.RaceUncheckedUpdateInput {
    return {
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.hippodrome !== undefined ? { hippodrome: dto.hippodrome } : {}),
      ...(dto.raceDate !== undefined ? { raceDate: parseDateOnly(dto.raceDate) } : {}),
      ...(dto.raceTime !== undefined ? { raceTime: parseTimeOnly(dto.raceTime) } : {}),
      ...(dto.prizeAmount !== undefined ? { prizeAmount: dto.prizeAmount } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    };
  }
}
