# Jockey racing

**Jockey racing - информационная система управления жокейскими скачками.**

Система хранит данные о скачках, лошадях, жокеях, владельцах, результатах участия, пользователях, ролях и журнале действий. Приложение собрано как монолит: один NestJS backend обслуживает REST API, Swagger и production-сборку React frontend, один PostgreSQL работает через Docker Compose.

## Функциональность

- Авторизация по JWT и bcrypt-хеши паролей.
- Роли: `admin`, `operator`, `owner`, `viewer`.
- CRUD для владельцев, лошадей, жокеев, скачек и результатов.
- Мягкое удаление и восстановление лошадей.
- Owner-scope: владелец видит только своих лошадей и их результаты.
- Отчёты: призёры на дату, скачки лошади, скачки жокея, лучшие лошади, лучшие жокеи, популярные ипподромы, статистика владельца, скачки за период.
- CSV export для призёров, лучших лошадей, лучших жокеев и статистики владельца.
- Dashboard с данными из базы.
- Audit logs для ключевых действий.
- Swagger/OpenAPI по адресу `/api/docs`.

## Стек

Node.js, TypeScript, NestJS, Prisma ORM, PostgreSQL, React, Vite, JWT, bcrypt, class-validator, Swagger, Docker, Docker Compose.

## Запуск через Docker на Windows

1. Установите Docker Desktop.
2. Откройте PowerShell в корне проекта.
3. Создайте реальный `.env` из примера:

```powershell
Copy-Item .env.example .env
```

4. Запустите приложение:

```powershell
docker compose up --build
```

5. Откройте frontend: http://localhost:3000
6. Откройте Swagger: http://localhost:3000/api/docs

pgAdmin опционален:

```powershell
docker compose --profile tools up --build
```

pgAdmin будет доступен на http://localhost:5050.

## Запуск через Docker на macOS

```bash
cp .env.example .env
docker compose up --build
```

Frontend: http://localhost:3000  
Swagger: http://localhost:3000/api/docs  
pgAdmin при необходимости:

```bash
docker compose --profile tools up --build
```

## Запуск через Docker на Linux

Установите Docker Engine и Docker Compose plugin, затем:

```bash
cp .env.example .env
docker compose up --build
```

Frontend: http://localhost:3000  
Swagger: http://localhost:3000/api/docs

## Локальный запуск без Docker

Требования: Node.js 20+, npm, доступный PostgreSQL.

1. Установите зависимости:

```bash
npm install
```

2. Создайте `.env` из `.env.example`.
3. Для локального запуска вне Docker поменяйте host в `DATABASE_URL` на `localhost`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/horse_racing?schema=public"
```

4. Примените миграции и seed:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

5. Запустите backend:

```bash
npm run start:dev
```

6. Во втором терминале запустите frontend:

```bash
npm run client:dev
```

Локальный Vite frontend откроется на http://localhost:5173 и будет проксировать `/api` на NestJS backend.

Production-режим локально:

```bash
npm run build
npm run start:prod
```

После этого React frontend отдаётся backend по http://localhost:3000.

## Тестовые пользователи

- `admin` / `admin123`
- `operator` / `operator123`
- `viewer` / `viewer123`
- `ivanov_owner` / `owner123`
- `club_owner` / `owner123`

Эти пароли предназначены только для тестового seed-окружения.

## Команды npm

```bash
npm run start:dev
npm run build
npm run start:prod
npm run prisma:generate
npm run prisma:migrate
npm run prisma:deploy
npm run prisma:seed
npm run client:dev
npm run client:build
npm run test
npm run lint
npm run format
```

## Как пересоздать БД

```bash
docker compose down -v
docker compose up --build
```

После удаления volume миграции применятся заново, seed создаст тестовые данные и пользователей.

## Как проверить БД

- Через pgAdmin: `docker compose --profile tools up --build`, затем http://localhost:5050.
- Через Swagger endpoints: http://localhost:3000/api/docs.
- Через Prisma Studio при локальной разработке:

```bash
npx prisma studio --schema backend/prisma/schema.prisma
```

## Структура проекта

```text
.
├── backend
│   ├── prisma
│   │   ├── migrations
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src
│       ├── audit-logs
│       ├── auth
│       ├── common
│       ├── horses
│       ├── jockeys
│       ├── owners
│       ├── prisma
│       ├── race-results
│       ├── races
│       ├── reports
│       └── users
├── database
│   ├── README.md
│   ├── queries.sql
│   ├── schema.sql
│   └── seed.sql
├── frontend
│   └── src
│       ├── api
│       ├── auth
│       ├── components
│       ├── hooks
│       ├── pages
│       └── utils
├── docker-compose.yml
├── Dockerfile
└── README.md
```

## Основные таблицы

- `owners`
- `horses`
- `jockeys`
- `races`
- `race_results`
- `users`
- `audit_logs`

## Бизнес-правила

- Результаты можно добавлять только для `completed` скачек.
- Для `planned` и `cancelled` скачек результаты запрещены.
- Одна лошадь не может участвовать в одной скачке дважды.
- Один жокей не может участвовать в одной скачке дважды.
- В одной скачке не может быть двух одинаковых мест.
- `place > 0`.
- `age` лошади больше 0 и меньше 50.
- `age` жокея больше 0 и меньше 100.
- `prize_amount >= 0`.
- `username` уникален.
- Пользователь `owner` обязан иметь `owner_id`.
- Пользователь не-owner не должен иметь `owner_id`.
- Лошадь удаляется мягко через `is_active = false` и `deleted_at`.
- Исторические `race_results` при soft delete не удаляются.
- `cancelled` скачки не участвуют в рейтингах.
- Призовые места считаются как `place <= 3`.

## Частые ошибки

- Порт `3000`, `5432` или `5050` занят: остановите другой сервис или поменяйте порт в `.env`.
- Docker Desktop не запущен: запустите Docker и повторите команду.
- Неверный `DATABASE_URL`: для Docker используйте host `postgres`, для локального запуска используйте `localhost`.
- База не успела подняться: Docker Compose ждёт healthcheck PostgreSQL, но при ручном запуске повторите команду миграции через несколько секунд.
- Конфликт volume после изменения схемы: выполните `docker compose down -v`, затем `docker compose up --build`.

## Проверка качества

В проект добавлены базовые service tests:

```bash
npm run test
```

Также проходят:

```bash
npm run lint
npm run build
```
