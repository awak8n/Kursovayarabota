# База данных Jockey racing

База данных называется `horse_racing` и работает в PostgreSQL.

Основные файлы:

- `schema.sql` - SQL-схема таблиц, enum-типов, ограничений, индексов и триггеров `updated_at`.
- `seed.sql` - тестовые данные и bcrypt-хеши тестовых пользователей.
- `queries.sql` - SQL-запросы для отчётов из задания.
- `../backend/prisma/schema.prisma` - Prisma-модель, согласованная с SQL-схемой.

Основные таблицы:

- `owners`
- `horses`
- `jockeys`
- `races`
- `race_results`
- `users`
- `audit_logs`

Ключевые правила:

- `race_results` хранит связь скачки, лошади, жокея и занятого места.
- Лошадь не может участвовать в одной скачке дважды.
- Жокей не может участвовать в одной скачке дважды.
- В одной скачке не может быть двух одинаковых мест.
- Призовые места считаются как `place <= 3`.
- Лошади удаляются мягко через `is_active = false` и `deleted_at`.
- История в `race_results` при мягком удалении лошади не удаляется.

Для приложения основным способом применения схемы являются Prisma migrations:

```bash
npm run prisma:deploy
npm run prisma:seed
```

При локальной разработке можно использовать:

```bash
npm run prisma:migrate
npm run prisma:seed
```
