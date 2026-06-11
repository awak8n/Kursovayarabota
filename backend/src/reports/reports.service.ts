import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { RaceStatus, UserRole } from '@prisma/client';
import { AuthenticatedUser } from '../common/authenticated-user.interface';
import { parseDateOnly, toCsv } from '../common/utils/date.util';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  prizeWinners(date: string, user: AuthenticatedUser) {
    this.ensureDate(date);
    return this.prisma.raceResult.findMany({
      where: {
        place: { lte: 3 },
        race: { raceDate: parseDateOnly(date), status: RaceStatus.completed },
        ...(user.role === UserRole.owner ? { horse: { ownerId: user.ownerId ?? -1 } } : {}),
      },
      include: this.resultInclude(),
      orderBy: [{ race: { raceTime: 'asc' } }, { place: 'asc' }],
    });
  }

  async horseRaces(horseId: number, user: AuthenticatedUser) {
    const horse = await this.prisma.horse.findUnique({ where: { id: horseId } });
    if (user.role === UserRole.owner && horse?.ownerId !== user.ownerId) {
      throw new ForbiddenException('Владелец может смотреть отчёты только по своим лошадям.');
    }

    return this.prisma.raceResult.findMany({
      where: { horseId },
      include: this.resultInclude(),
      orderBy: [{ race: { raceDate: 'desc' } }, { race: { raceTime: 'desc' } }],
    });
  }

  jockeyRaces(jockeyId: number, user: AuthenticatedUser) {
    return this.prisma.raceResult.findMany({
      where: {
        jockeyId,
        ...(user.role === UserRole.owner ? { horse: { ownerId: user.ownerId ?? -1 } } : {}),
      },
      include: this.resultInclude(),
      orderBy: [{ race: { raceDate: 'desc' } }, { race: { raceTime: 'desc' } }],
    });
  }

  async topHorses(user?: AuthenticatedUser) {
    const groups = await this.prisma.raceResult.groupBy({
      by: ['horseId'],
      where: {
        place: { lte: 3 },
        race: { status: RaceStatus.completed },
        ...(user?.role === UserRole.owner ? { horse: { ownerId: user.ownerId ?? -1 } } : {}),
      },
      _count: { _all: true },
    });

    const max = Math.max(0, ...groups.map((group) => group._count._all));
    const winners = groups.filter((group) => group._count._all === max && max > 0);
    const horses = await this.prisma.horse.findMany({
      where: { id: { in: winners.map((winner) => winner.horseId) } },
      include: { owner: true },
      orderBy: { nickname: 'asc' },
    });
    const countByHorse = new Map(winners.map((winner) => [winner.horseId, winner._count._all]));

    return horses.map((horse) => ({
      horse,
      prizePlacesCount: countByHorse.get(horse.id) ?? 0,
    }));
  }

  async topJockeys(user?: AuthenticatedUser) {
    const groups = await this.prisma.raceResult.groupBy({
      by: ['jockeyId'],
      where: {
        place: { lte: 3 },
        race: { status: RaceStatus.completed },
        ...(user?.role === UserRole.owner ? { horse: { ownerId: user.ownerId ?? -1 } } : {}),
      },
      _count: { _all: true },
    });

    const max = Math.max(0, ...groups.map((group) => group._count._all));
    const winners = groups.filter((group) => group._count._all === max && max > 0);
    const jockeys = await this.prisma.jockey.findMany({
      where: { id: { in: winners.map((winner) => winner.jockeyId) } },
      orderBy: { fullName: 'asc' },
    });
    const countByJockey = new Map(winners.map((winner) => [winner.jockeyId, winner._count._all]));

    return jockeys.map((jockey) => ({
      jockey,
      prizePlacesCount: countByJockey.get(jockey.id) ?? 0,
    }));
  }

  async popularHippodromes() {
    const groups = await this.prisma.race.groupBy({
      by: ['hippodrome'],
      where: { status: RaceStatus.completed },
      _count: { _all: true },
      orderBy: { hippodrome: 'asc' },
    });

    const max = Math.max(0, ...groups.map((group) => group._count._all));
    return groups
      .filter((group) => group._count._all === max && max > 0)
      .map((group) => ({ hippodrome: group.hippodrome, racesCount: group._count._all }));
  }

  async ownerStatistics(ownerId: number, user: AuthenticatedUser) {
    this.ensureOwnerScope(ownerId, user);

    const owner = await this.prisma.owner.findUnique({ where: { id: ownerId } });
    const [horsesCount, participationsCount, winsCount, prizePlacesCount] = await Promise.all([
      this.prisma.horse.count({ where: { ownerId } }),
      this.prisma.raceResult.count({ where: { horse: { ownerId }, race: { status: RaceStatus.completed } } }),
      this.prisma.raceResult.count({ where: { horse: { ownerId }, race: { status: RaceStatus.completed }, place: 1 } }),
      this.prisma.raceResult.count({
        where: { horse: { ownerId }, race: { status: RaceStatus.completed }, place: { lte: 3 } },
      }),
    ]);

    return {
      owner,
      horsesCount,
      participationsCount,
      winsCount,
      prizePlacesCount,
    };
  }

  async dashboard(user: AuthenticatedUser) {
    const ownerHorseFilter = user.role === UserRole.owner ? { horse: { ownerId: user.ownerId ?? -1 } } : {};
    const ownerId = user.role === UserRole.owner ? user.ownerId ?? -1 : undefined;

    const [completedRacesCount, plannedRacesCount, activeHorsesCount, activeJockeysCount, ownersCount, latestResults] =
      await Promise.all([
        user.role === UserRole.owner
          ? this.prisma.race.count({ where: { status: RaceStatus.completed, results: { some: ownerHorseFilter } } })
          : this.prisma.race.count({ where: { status: RaceStatus.completed } }),
        user.role === UserRole.owner
          ? this.prisma.race.count({ where: { status: RaceStatus.planned, results: { some: ownerHorseFilter } } })
          : this.prisma.race.count({ where: { status: RaceStatus.planned } }),
        this.prisma.horse.count({ where: { isActive: true, ...(ownerId ? { ownerId } : {}) } }),
        this.prisma.jockey.count({ where: { isActive: true } }),
        user.role === UserRole.owner ? 1 : this.prisma.owner.count(),
        this.prisma.raceResult.findMany({
          where: {
            race: { status: RaceStatus.completed },
            ...(user.role === UserRole.owner ? { horse: { ownerId: user.ownerId ?? -1 } } : {}),
          },
          include: this.resultInclude(),
          orderBy: [{ race: { raceDate: 'desc' } }, { race: { raceTime: 'desc' } }, { place: 'asc' }],
          take: 10,
        }),
      ]);

    return {
      completedRacesCount,
      plannedRacesCount,
      activeHorsesCount,
      activeJockeysCount,
      ownersCount,
      topHorses: await this.topHorses(user),
      topJockeys: await this.topJockeys(user),
      popularHippodromes: await this.popularHippodromes(),
      latestResults,
    };
  }

  racesPeriod(dateFrom: string, dateTo: string) {
    this.ensureDate(dateFrom);
    this.ensureDate(dateTo);
    return this.prisma.race.findMany({
      where: {
        raceDate: {
          gte: parseDateOnly(dateFrom),
          lte: parseDateOnly(dateTo),
        },
      },
      include: { results: true },
      orderBy: [{ raceDate: 'asc' }, { raceTime: 'asc' }],
    });
  }

  async prizeWinnersCsv(date: string, user: AuthenticatedUser) {
    const rows = await this.prizeWinners(date, user);
    return toCsv(
      rows.map((row) => ({
        race_id: row.raceId,
        race_title: row.race.title,
        hippodrome: row.race.hippodrome,
        race_date: row.race.raceDate.toISOString().slice(0, 10),
        horse: row.horse.nickname,
        jockey: row.jockey.fullName,
        place: row.place,
      })),
    );
  }

  async topHorsesCsv(user: AuthenticatedUser) {
    const rows = await this.topHorses(user);
    return toCsv(rows.map((row) => ({ horse: row.horse.nickname, owner: row.horse.owner.name, prize_places: row.prizePlacesCount })));
  }

  async topJockeysCsv(user: AuthenticatedUser) {
    const rows = await this.topJockeys(user);
    return toCsv(rows.map((row) => ({ jockey: row.jockey.fullName, prize_places: row.prizePlacesCount })));
  }

  async ownerStatisticsCsv(ownerId: number, user: AuthenticatedUser) {
    const stats = await this.ownerStatistics(ownerId, user);
    return toCsv([
      {
        owner: stats.owner?.name ?? '',
        horses_count: stats.horsesCount,
        participations: stats.participationsCount,
        wins: stats.winsCount,
        prize_places: stats.prizePlacesCount,
      },
    ]);
  }

  private ensureOwnerScope(ownerId: number, user: AuthenticatedUser) {
    if (user.role === UserRole.owner && user.ownerId !== ownerId) {
      throw new ForbiddenException('Владелец может смотреть статистику только своего профиля.');
    }
  }

  private ensureDate(value?: string) {
    if (!value || Number.isNaN(Date.parse(value))) {
      throw new BadRequestException('Передайте дату в формате YYYY-MM-DD.');
    }
  }

  private resultInclude() {
    return {
      race: true,
      horse: { include: { owner: true } },
      jockey: true,
    } as const;
  }
}
