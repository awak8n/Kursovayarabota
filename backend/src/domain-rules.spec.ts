import { BadRequestException } from '@nestjs/common';
import { RaceStatus, UserRole } from '@prisma/client';
import { HorsesService } from './horses/horses.service';
import { JockeysService } from './jockeys/jockeys.service';
import { OwnersService } from './owners/owners.service';
import { RaceResultsService } from './race-results/race-results.service';
import { RacesService } from './races/races.service';
import { ReportsService } from './reports/reports.service';

const admin = { id: 1, username: 'admin', role: UserRole.admin, ownerId: null };
const owner = { id: 4, username: 'ivanov_owner', role: UserRole.owner, ownerId: 10 };
const audit = { log: jest.fn() };

describe('domain services', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates an owner and writes audit log', async () => {
    const prisma = {
      owner: {
        create: jest.fn().mockResolvedValue({ id: 1, name: 'Owner' }),
      },
    };
    const service = new OwnersService(prisma as never, audit as never);

    await expect(service.create({ name: 'Owner', type: 'person' }, admin)).resolves.toEqual({ id: 1, name: 'Owner' });
    expect(audit.log).toHaveBeenCalledWith(1, 'CREATE', 'owner', 1, { name: 'Owner', type: 'person' });
  });

  it('creates a horse for the selected owner', async () => {
    const prisma = {
      horse: {
        create: jest.fn().mockResolvedValue({ id: 1, nickname: 'Гром', ownerId: 10 }),
      },
    };
    const service = new HorsesService(prisma as never, audit as never);
    const dto = { nickname: 'Гром', color: 'Вороная', age: 5, ownerId: 10 };

    await expect(service.create(dto, owner)).resolves.toEqual({ id: 1, nickname: 'Гром', ownerId: 10 });
    expect(prisma.horse.create).toHaveBeenCalledWith({ data: dto, include: { owner: true } });
  });

  it('creates a jockey', async () => {
    const prisma = {
      jockey: {
        create: jest.fn().mockResolvedValue({ id: 1, fullName: 'Смирнов Павел', age: 29 }),
      },
    };
    const service = new JockeysService(prisma as never, audit as never);

    await expect(service.create({ fullName: 'Смирнов Павел', age: 29 }, admin)).resolves.toMatchObject({ id: 1 });
  });

  it('creates a race with parsed date and time', async () => {
    const prisma = {
      race: {
        create: jest.fn().mockResolvedValue({ id: 1, title: 'Кубок', status: RaceStatus.completed }),
      },
    };
    const service = new RacesService(prisma as never, audit as never);

    await service.create(
      {
        title: 'Кубок',
        hippodrome: 'Центральный ипподром',
        raceDate: '2025-05-10',
        raceTime: '12:00',
        prizeAmount: 1000,
        status: RaceStatus.completed,
      },
      admin,
    );

    expect(prisma.race.create.mock.calls[0][0].data.raceDate).toBeInstanceOf(Date);
    expect(prisma.race.create.mock.calls[0][0].data.raceTime).toBeInstanceOf(Date);
  });

  it('creates a result only after business checks pass', async () => {
    const prisma = raceResultPrismaMock();
    prisma.raceResult.create.mockResolvedValue({ raceId: 1, horseId: 1, jockeyId: 1, place: 1 });
    const service = new RaceResultsService(prisma as never, audit as never);

    await expect(service.create({ raceId: 1, horseId: 1, jockeyId: 1, place: 1 }, admin)).resolves.toMatchObject({
      raceId: 1,
      place: 1,
    });
  });

  it('rejects one horse twice in one race', async () => {
    const prisma = raceResultPrismaMock();
    prisma.raceResult.findUnique.mockResolvedValue({ raceId: 1, horseId: 1 });
    const service = new RaceResultsService(prisma as never, audit as never);

    await expect(service.create({ raceId: 1, horseId: 1, jockeyId: 1, place: 1 }, admin)).rejects.toThrow(BadRequestException);
  });

  it('rejects one jockey twice in one race', async () => {
    const prisma = raceResultPrismaMock();
    prisma.raceResult.findFirst.mockResolvedValueOnce({ raceId: 1, jockeyId: 1 });
    const service = new RaceResultsService(prisma as never, audit as never);

    await expect(service.create({ raceId: 1, horseId: 1, jockeyId: 1, place: 1 }, admin)).rejects.toThrow(
      'Один жокей не может участвовать в одной скачке дважды.',
    );
  });

  it('rejects the same place twice in one race', async () => {
    const prisma = raceResultPrismaMock();
    prisma.raceResult.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce({ raceId: 1, place: 1 });
    const service = new RaceResultsService(prisma as never, audit as never);

    await expect(service.create({ raceId: 1, horseId: 1, jockeyId: 1, place: 1 }, admin)).rejects.toThrow(
      'В одной скачке не может быть двух одинаковых мест.',
    );
  });

  it('limits owner horse list to own owner_id', async () => {
    const prisma = {
      horse: {
        findMany: jest.fn().mockResolvedValue([]),
      },
    };
    const service = new HorsesService(prisma as never, audit as never);

    await service.findAll(owner, {});
    expect(prisma.horse.findMany.mock.calls[0][0].where.ownerId).toBe(10);
  });

  it('prize winners report uses place <= 3 and completed races only', async () => {
    const prisma = {
      raceResult: {
        findMany: jest.fn().mockResolvedValue([]),
      },
    };
    const service = new ReportsService(prisma as never);

    await service.prizeWinners('2025-05-10', admin);
    expect(prisma.raceResult.findMany.mock.calls[0][0].where.place).toEqual({ lte: 3 });
    expect(prisma.raceResult.findMany.mock.calls[0][0].where.race.status).toBe(RaceStatus.completed);
  });

  it('soft delete horse does not delete historical race_results', async () => {
    const prisma = {
      horse: {
        findUnique: jest.fn().mockResolvedValue({
          id: 1,
          nickname: 'Гром',
          ownerId: 10,
          raceResults: [{ raceId: 1, horseId: 1 }],
        }),
        update: jest.fn().mockResolvedValue({ id: 1, isActive: false, deletedAt: new Date() }),
      },
      raceResult: {
        deleteMany: jest.fn(),
      },
    };
    const service = new HorsesService(prisma as never, audit as never);

    await service.softDelete(1, owner);
    expect(prisma.horse.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { isActive: false, deletedAt: expect.any(Date) },
      include: { owner: true },
    });
    expect(prisma.raceResult.deleteMany).not.toHaveBeenCalled();
  });
});

function raceResultPrismaMock() {
  return {
    race: {
      findUnique: jest.fn().mockResolvedValue({ id: 1, status: RaceStatus.completed }),
    },
    horse: {
      findUnique: jest.fn().mockResolvedValue({ id: 1, isActive: true }),
    },
    jockey: {
      findUnique: jest.fn().mockResolvedValue({ id: 1, isActive: true }),
    },
    raceResult: {
      findUnique: jest.fn().mockResolvedValue(null),
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
    },
  };
}
