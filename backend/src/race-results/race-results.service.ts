import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { RaceStatus, UserRole } from '@prisma/client';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRaceResultDto } from './dto/create-race-result.dto';
import { UpdateRaceResultDto } from './dto/update-race-result.dto';

@Injectable()
export class RaceResultsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(dto: CreateRaceResultDto, user: AuthenticatedUser) {
    await this.validateRaceResult(dto);
    const result = await this.prisma.raceResult.create({
      data: dto,
      include: this.includeRelations(),
    });
    await this.auditLogsService.log(user.id, 'CREATE', 'race_result', dto.raceId, dto);
    return result;
  }

  findAll(user: AuthenticatedUser, raceId?: number) {
    return this.prisma.raceResult.findMany({
      where: {
        ...(raceId ? { raceId } : {}),
        ...(user.role === UserRole.owner ? { horse: { ownerId: user.ownerId ?? -1 } } : {}),
      },
      orderBy: [{ race: { raceDate: 'desc' } }, { raceId: 'asc' }, { place: 'asc' }],
      include: this.includeRelations(),
    });
  }

  findByRace(raceId: number, user: AuthenticatedUser) {
    return this.findAll(user, raceId);
  }

  async findOne(raceId: number, horseId: number, user: AuthenticatedUser) {
    const result = await this.prisma.raceResult.findUnique({
      where: { raceId_horseId: { raceId, horseId } },
      include: this.includeRelations(),
    });

    if (!result) {
      throw new NotFoundException('Результат скачки не найден.');
    }

    if (user.role === UserRole.owner && result.horse.ownerId !== user.ownerId) {
      throw new ForbiddenException('Владелец может видеть только результаты своих лошадей.');
    }

    return result;
  }

  async update(raceId: number, horseId: number, dto: UpdateRaceResultDto, user: AuthenticatedUser) {
    const existing = await this.findOne(raceId, horseId, user);
    await this.validateRaceStatus(existing.raceId);

    const nextJockeyId = dto.jockeyId ?? existing.jockeyId;
    const nextPlace = dto.place ?? existing.place;

    await this.validateActiveJockey(nextJockeyId);
    await this.ensureJockeyNotDuplicated(raceId, nextJockeyId, horseId);
    await this.ensurePlaceNotDuplicated(raceId, nextPlace, horseId);

    const result = await this.prisma.raceResult.update({
      where: { raceId_horseId: { raceId, horseId } },
      data: { jockeyId: nextJockeyId, place: nextPlace },
      include: this.includeRelations(),
    });
    await this.auditLogsService.log(user.id, 'UPDATE', 'race_result', raceId, { raceId, horseId, ...dto });
    return result;
  }

  async remove(raceId: number, horseId: number, user: AuthenticatedUser) {
    await this.findOne(raceId, horseId, user);
    const result = await this.prisma.raceResult.delete({
      where: { raceId_horseId: { raceId, horseId } },
      include: this.includeRelations(),
    });
    await this.auditLogsService.log(user.id, 'DELETE', 'race_result', raceId, { raceId, horseId });
    return result;
  }

  private async validateRaceResult(dto: CreateRaceResultDto) {
    await this.validateRaceStatus(dto.raceId);
    await this.validateActiveHorse(dto.horseId);
    await this.validateActiveJockey(dto.jockeyId);
    await this.ensureHorseNotDuplicated(dto.raceId, dto.horseId);
    await this.ensureJockeyNotDuplicated(dto.raceId, dto.jockeyId);
    await this.ensurePlaceNotDuplicated(dto.raceId, dto.place);
  }

  private async validateRaceStatus(raceId: number) {
    const race = await this.prisma.race.findUnique({ where: { id: raceId } });
    if (!race) {
      throw new NotFoundException('Скачка не найдена.');
    }

    if (race.status === RaceStatus.planned) {
      throw new BadRequestException('Нельзя добавить результат: скачка ещё запланирована.');
    }

    if (race.status === RaceStatus.cancelled) {
      throw new BadRequestException('Нельзя добавить результат: скачка отменена.');
    }
  }

  private async validateActiveHorse(horseId: number) {
    const horse = await this.prisma.horse.findUnique({ where: { id: horseId } });
    if (!horse) {
      throw new NotFoundException('Лошадь не найдена.');
    }

    if (!horse.isActive) {
      throw new BadRequestException('Нельзя добавить результат для мягко удалённой лошади.');
    }
  }

  private async validateActiveJockey(jockeyId: number) {
    const jockey = await this.prisma.jockey.findUnique({ where: { id: jockeyId } });
    if (!jockey) {
      throw new NotFoundException('Жокей не найден.');
    }

    if (!jockey.isActive) {
      throw new BadRequestException('Нельзя добавить результат для неактивного жокея.');
    }
  }

  private async ensureHorseNotDuplicated(raceId: number, horseId: number) {
    const duplicate = await this.prisma.raceResult.findUnique({ where: { raceId_horseId: { raceId, horseId } } });
    if (duplicate) {
      throw new BadRequestException('Одна лошадь не может участвовать в одной скачке дважды.');
    }
  }

  private async ensureJockeyNotDuplicated(raceId: number, jockeyId: number, currentHorseId?: number) {
    const duplicate = await this.prisma.raceResult.findFirst({
      where: {
        raceId,
        jockeyId,
        ...(currentHorseId ? { horseId: { not: currentHorseId } } : {}),
      },
    });
    if (duplicate) {
      throw new BadRequestException('Один жокей не может участвовать в одной скачке дважды.');
    }
  }

  private async ensurePlaceNotDuplicated(raceId: number, place: number, currentHorseId?: number) {
    if (place <= 0) {
      throw new BadRequestException('Место должно быть положительным.');
    }

    const duplicate = await this.prisma.raceResult.findFirst({
      where: {
        raceId,
        place,
        ...(currentHorseId ? { horseId: { not: currentHorseId } } : {}),
      },
    });
    if (duplicate) {
      throw new BadRequestException('В одной скачке не может быть двух одинаковых мест.');
    }
  }

  private includeRelations() {
    return {
      race: true,
      horse: { include: { owner: true } },
      jockey: true,
    } as const;
  }
}
