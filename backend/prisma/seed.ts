import { PrismaClient, RaceStatus, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const date = (value: string) => new Date(`${value}T00:00:00.000Z`);
const time = (value: string) => new Date(`1970-01-01T${value}:00.000Z`);

async function main() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log('Seed skipped: users already exist.');
    return;
  }

  await prisma.auditLog.deleteMany();
  await prisma.raceResult.deleteMany();
  await prisma.user.deleteMany();
  await prisma.race.deleteMany();
  await prisma.jockey.deleteMany();
  await prisma.horse.deleteMany();
  await prisma.owner.deleteMany();

  await prisma.owner.createMany({
    data: [
      {
        id: 1,
        name: 'Иванов Иван Иванович',
        type: 'person',
        email: 'ivanov@example.com',
        phone: '+7-900-111-11-11',
      },
      {
        id: 2,
        name: 'Конный клуб "Гран-при"',
        type: 'organization',
        email: 'club@example.com',
        phone: '+7-900-222-22-22',
      },
      {
        id: 3,
        name: 'Петров Алексей Сергеевич',
        type: 'person',
        email: 'petrov@example.com',
        phone: '+7-900-333-33-33',
      },
      {
        id: 4,
        name: 'Северные конюшни',
        type: 'organization',
        email: 'north-stables@example.com',
        phone: '+7-900-444-44-44',
      },
    ],
  });

  await prisma.horse.createMany({
    data: [
      {
        id: 1,
        nickname: 'Гром',
        color: 'Вороная',
        age: 5,
        birthPlace: 'Казань',
        stableLocation: 'Центральная конюшня',
        ownerId: 1,
      },
      {
        id: 2,
        nickname: 'Стрела',
        color: 'Гнедая',
        age: 4,
        birthPlace: 'Москва',
        stableLocation: 'Конный клуб "Гран-при"',
        ownerId: 2,
      },
      {
        id: 3,
        nickname: 'Ветер',
        color: 'Рыжая',
        age: 6,
        birthPlace: 'Санкт-Петербург',
        stableLocation: 'Центральная конюшня',
        ownerId: 1,
      },
      {
        id: 4,
        nickname: 'Ночь',
        color: 'Вороная',
        age: 5,
        birthPlace: 'Тверь',
        stableLocation: 'Южная конюшня',
        ownerId: 3,
      },
      {
        id: 5,
        nickname: 'Буран',
        color: 'Серая',
        age: 7,
        birthPlace: 'Новосибирск',
        stableLocation: 'Северные конюшни',
        ownerId: 4,
      },
    ],
  });

  await prisma.jockey.createMany({
    data: [
      { id: 1, fullName: 'Смирнов Павел Андреевич', age: 29 },
      { id: 2, fullName: 'Кузнецов Дмитрий Олегович', age: 34 },
      { id: 3, fullName: 'Орлов Максим Игоревич', age: 27 },
      { id: 4, fullName: 'Соколова Анна Викторовна', age: 31 },
      { id: 5, fullName: 'Морозов Сергей Петрович', age: 36 },
    ],
  });

  await prisma.race.createMany({
    data: [
      {
        id: 1,
        title: 'Весенний кубок',
        hippodrome: 'Центральный ипподром',
        raceDate: date('2025-05-10'),
        raceTime: time('12:00'),
        prizeAmount: '100000.00',
        status: RaceStatus.completed,
      },
      {
        id: 2,
        title: 'Осеннее дерби',
        hippodrome: 'Северный ипподром',
        raceDate: date('2025-09-20'),
        raceTime: time('15:30'),
        prizeAmount: '150000.00',
        status: RaceStatus.completed,
      },
      {
        id: 3,
        title: 'Зимний спринт',
        hippodrome: 'Центральный ипподром',
        raceDate: date('2025-12-05'),
        raceTime: time('11:00'),
        prizeAmount: '90000.00',
        status: RaceStatus.completed,
      },
      {
        id: 4,
        title: 'Летняя классика',
        hippodrome: 'Южный ипподром',
        raceDate: date('2026-06-15'),
        raceTime: time('14:00'),
        prizeAmount: '120000.00',
        status: RaceStatus.planned,
      },
      {
        id: 5,
        title: 'Благотворительный заезд',
        hippodrome: 'Центральный ипподром',
        raceDate: date('2025-07-01'),
        raceTime: time('13:00'),
        prizeAmount: '50000.00',
        status: RaceStatus.cancelled,
      },
      {
        id: 6,
        title: 'Большой приз сезона',
        hippodrome: 'Северный ипподром',
        raceDate: date('2026-03-18'),
        raceTime: time('16:00'),
        prizeAmount: '200000.00',
        status: RaceStatus.completed,
      },
    ],
  });

  await prisma.raceResult.createMany({
    data: [
      { raceId: 1, horseId: 1, jockeyId: 1, place: 1 },
      { raceId: 1, horseId: 2, jockeyId: 2, place: 2 },
      { raceId: 1, horseId: 3, jockeyId: 3, place: 3 },
      { raceId: 1, horseId: 4, jockeyId: 4, place: 4 },
      { raceId: 2, horseId: 2, jockeyId: 1, place: 1 },
      { raceId: 2, horseId: 4, jockeyId: 2, place: 2 },
      { raceId: 2, horseId: 5, jockeyId: 3, place: 3 },
      { raceId: 2, horseId: 1, jockeyId: 4, place: 4 },
      { raceId: 3, horseId: 3, jockeyId: 2, place: 1 },
      { raceId: 3, horseId: 1, jockeyId: 3, place: 2 },
      { raceId: 3, horseId: 2, jockeyId: 4, place: 3 },
      { raceId: 3, horseId: 5, jockeyId: 1, place: 4 },
      { raceId: 6, horseId: 1, jockeyId: 2, place: 1 },
      { raceId: 6, horseId: 4, jockeyId: 3, place: 2 },
      { raceId: 6, horseId: 2, jockeyId: 1, place: 3 },
      { raceId: 6, horseId: 3, jockeyId: 4, place: 4 },
      { raceId: 6, horseId: 5, jockeyId: 5, place: 5 },
    ],
  });

  const [adminHash, operatorHash, viewerHash, ownerHash] = await Promise.all([
    bcrypt.hash('admin123', 10),
    bcrypt.hash('operator123', 10),
    bcrypt.hash('viewer123', 10),
    bcrypt.hash('owner123', 10),
  ]);

  await prisma.user.createMany({
    data: [
      { id: 1, username: 'admin', passwordHash: adminHash, role: UserRole.admin },
      { id: 2, username: 'operator', passwordHash: operatorHash, role: UserRole.operator },
      { id: 3, username: 'viewer', passwordHash: viewerHash, role: UserRole.viewer },
      { id: 4, username: 'ivanov_owner', passwordHash: ownerHash, role: UserRole.owner, ownerId: 1 },
      { id: 5, username: 'club_owner', passwordHash: ownerHash, role: UserRole.owner, ownerId: 2 },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      { userId: 1, action: 'CREATE', entityType: 'owner', entityId: 1, details: { name: 'Иванов Иван Иванович' } },
      { userId: 1, action: 'CREATE', entityType: 'owner', entityId: 2, details: { name: 'Конный клуб "Гран-при"' } },
      { userId: 2, action: 'CREATE', entityType: 'horse', entityId: 1, details: { nickname: 'Гром' } },
      { userId: 2, action: 'CREATE', entityType: 'race', entityId: 1, details: { title: 'Весенний кубок' } },
      { userId: 2, action: 'CREATE', entityType: 'race_result', entityId: 1, details: { raceId: 1, horseId: 1, place: 1 } },
    ],
  });

  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('owners', 'id'), COALESCE((SELECT MAX(id) FROM owners), 1))`;
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('horses', 'id'), COALESCE((SELECT MAX(id) FROM horses), 1))`;
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('jockeys', 'id'), COALESCE((SELECT MAX(id) FROM jockeys), 1))`;
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('races', 'id'), COALESCE((SELECT MAX(id) FROM races), 1))`;
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1))`;
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('audit_logs', 'id'), COALESCE((SELECT MAX(id) FROM audit_logs), 1))`;

  console.log('Seed completed. Test users: admin/admin123, operator/operator123, viewer/viewer123, ivanov_owner/owner123, club_owner/owner123');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
