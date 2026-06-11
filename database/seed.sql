-- =========================================================
-- Horse Racing Information System
-- Seed data for PostgreSQL
-- =========================================================

TRUNCATE TABLE audit_logs RESTART IDENTITY CASCADE;
TRUNCATE TABLE race_results RESTART IDENTITY CASCADE;
TRUNCATE TABLE users RESTART IDENTITY CASCADE;
TRUNCATE TABLE races RESTART IDENTITY CASCADE;
TRUNCATE TABLE jockeys RESTART IDENTITY CASCADE;
TRUNCATE TABLE horses RESTART IDENTITY CASCADE;
TRUNCATE TABLE owners RESTART IDENTITY CASCADE;

-- =========================================================
-- Owners
-- =========================================================

INSERT INTO owners (id, name, type, email, phone) VALUES
(1, 'Иванов Иван Иванович', 'person', 'ivanov@example.com', '+7-900-111-11-11'),
(2, 'Конный клуб "Гран-при"', 'organization', 'club@example.com', '+7-900-222-22-22'),
(3, 'Петров Алексей Сергеевич', 'person', 'petrov@example.com', '+7-900-333-33-33'),
(4, 'Северные конюшни', 'organization', 'north-stables@example.com', '+7-900-444-44-44');

-- =========================================================
-- Horses
-- =========================================================

INSERT INTO horses (
    id,
    nickname,
    color,
    age,
    birth_place,
    stable_location,
    owner_id,
    is_active
) VALUES
(1, 'Гром', 'Вороная', 5, 'Казань', 'Центральная конюшня', 1, TRUE),
(2, 'Стрела', 'Гнедая', 4, 'Москва', 'Конный клуб "Гран-при"', 2, TRUE),
(3, 'Ветер', 'Рыжая', 6, 'Санкт-Петербург', 'Центральная конюшня', 1, TRUE),
(4, 'Ночь', 'Вороная', 5, 'Тверь', 'Южная конюшня', 3, TRUE),
(5, 'Буран', 'Серая', 7, 'Новосибирск', 'Северные конюшни', 4, TRUE);

-- =========================================================
-- Jockeys
-- =========================================================

INSERT INTO jockeys (id, full_name, age, is_active) VALUES
(1, 'Смирнов Павел Андреевич', 29, TRUE),
(2, 'Кузнецов Дмитрий Олегович', 34, TRUE),
(3, 'Орлов Максим Игоревич', 27, TRUE),
(4, 'Соколова Анна Викторовна', 31, TRUE),
(5, 'Морозов Сергей Петрович', 36, TRUE);

-- =========================================================
-- Races
-- =========================================================

INSERT INTO races (
    id,
    title,
    hippodrome,
    race_date,
    race_time,
    prize_amount,
    status
) VALUES
(1, 'Весенний кубок', 'Центральный ипподром', '2025-05-10', '12:00', 100000.00, 'completed'),
(2, 'Осеннее дерби', 'Северный ипподром', '2025-09-20', '15:30', 150000.00, 'completed'),
(3, 'Зимний спринт', 'Центральный ипподром', '2025-12-05', '11:00', 90000.00, 'completed'),
(4, 'Летняя классика', 'Южный ипподром', '2026-06-15', '14:00', 120000.00, 'planned'),
(5, 'Благотворительный заезд', 'Центральный ипподром', '2025-07-01', '13:00', 50000.00, 'cancelled'),
(6, 'Большой приз сезона', 'Северный ипподром', '2026-03-18', '16:00', 200000.00, 'completed');

-- =========================================================
-- Race results
-- Results are added only for completed races
-- =========================================================

-- Race 1: Весенний кубок
INSERT INTO race_results (race_id, horse_id, jockey_id, place) VALUES
(1, 1, 1, 1),
(1, 2, 2, 2),
(1, 3, 3, 3),
(1, 4, 4, 4);

-- Race 2: Осеннее дерби
INSERT INTO race_results (race_id, horse_id, jockey_id, place) VALUES
(2, 2, 1, 1),
(2, 4, 2, 2),
(2, 5, 3, 3),
(2, 1, 4, 4);

-- Race 3: Зимний спринт
INSERT INTO race_results (race_id, horse_id, jockey_id, place) VALUES
(3, 3, 2, 1),
(3, 1, 3, 2),
(3, 2, 4, 3),
(3, 5, 1, 4);

-- Race 6: Большой приз сезона
INSERT INTO race_results (race_id, horse_id, jockey_id, place) VALUES
(6, 1, 2, 1),
(6, 4, 3, 2),
(6, 2, 1, 3),
(6, 3, 4, 4),
(6, 5, 5, 5);

-- =========================================================
-- Users
-- Password hashes are valid bcrypt hashes for test seed users.
-- =========================================================

INSERT INTO users (
    id,
    username,
    password_hash,
    role,
    owner_id,
    is_active
) VALUES
(1, 'admin', '$2b$10$8fO2QmCcfpBv9HJZNGnTbOkwarszZyWgP7H4QQi3DgjWEcULoXqSO', 'admin', NULL, TRUE),
(2, 'operator', '$2b$10$1yXYrGTzvbrdaOZkTrcdMO7o61twS1yt05GMMgnjsGBArNk5Q6DQO', 'operator', NULL, TRUE),
(3, 'viewer', '$2b$10$F9vwxf6NWHpmK7/AicmTXec5EYVQUp9KcFbLroZgP1bx4.i1ApgbC', 'viewer', NULL, TRUE),
(4, 'ivanov_owner', '$2b$10$BKH6J5U0h4RE75FzBQ4wUu7KkQOPsiNVXBUg3lI/eqqRyRHpjJj2a', 'owner', 1, TRUE),
(5, 'club_owner', '$2b$10$BKH6J5U0h4RE75FzBQ4wUu7KkQOPsiNVXBUg3lI/eqqRyRHpjJj2a', 'owner', 2, TRUE);

-- =========================================================
-- Audit logs
-- =========================================================

INSERT INTO audit_logs (
    user_id,
    action,
    entity_type,
    entity_id,
    details
) VALUES
(1, 'CREATE', 'owner', 1, '{"name": "Иванов Иван Иванович"}'),
(1, 'CREATE', 'owner', 2, '{"name": "Конный клуб Гран-при"}'),
(2, 'CREATE', 'horse', 1, '{"nickname": "Гром"}'),
(2, 'CREATE', 'horse', 2, '{"nickname": "Стрела"}'),
(2, 'CREATE', 'race', 1, '{"title": "Весенний кубок"}'),
(2, 'CREATE', 'race_result', 1, '{"race_id": 1, "horse_id": 1, "place": 1}');

-- =========================================================
-- Reset sequences after explicit IDs
-- =========================================================

SELECT setval(pg_get_serial_sequence('owners', 'id'), COALESCE((SELECT MAX(id) FROM owners), 1));
SELECT setval(pg_get_serial_sequence('horses', 'id'), COALESCE((SELECT MAX(id) FROM horses), 1));
SELECT setval(pg_get_serial_sequence('jockeys', 'id'), COALESCE((SELECT MAX(id) FROM jockeys), 1));
SELECT setval(pg_get_serial_sequence('races', 'id'), COALESCE((SELECT MAX(id) FROM races), 1));
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('audit_logs', 'id'), COALESCE((SELECT MAX(id) FROM audit_logs), 1));
