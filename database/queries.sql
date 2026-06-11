-- =========================================================
-- Horse Racing Information System
-- Required and extended SQL queries
-- PostgreSQL
-- =========================================================


-- =========================================================
-- 1. Список лошадей и жокеев, занявших призовые места
--    на заданную дату
--
-- Призовые места: place <= 3
--
-- Для проверки:
-- дата: '2025-05-10'
-- =========================================================

SELECT
    r.id AS race_id,
    r.title AS race_title,
    r.hippodrome,
    r.race_date,
    r.race_time,
    h.id AS horse_id,
    h.nickname AS horse_nickname,
    j.id AS jockey_id,
    j.full_name AS jockey_full_name,
    rr.place
FROM race_results rr
JOIN races r ON r.id = rr.race_id
JOIN horses h ON h.id = rr.horse_id
JOIN jockeys j ON j.id = rr.jockey_id
WHERE r.race_date = DATE '2025-05-10'
  AND rr.place <= 3
  AND r.status = 'completed'
ORDER BY r.race_time, rr.place;


-- =========================================================
-- 2. Список скачек, в которых принимала участие заданная лошадь
--
-- Для проверки:
-- horse_id = 1
-- =========================================================

SELECT
    h.id AS horse_id,
    h.nickname AS horse_nickname,
    r.id AS race_id,
    r.title AS race_title,
    r.hippodrome,
    r.race_date,
    r.race_time,
    r.prize_amount,
    r.status,
    j.full_name AS jockey_full_name,
    rr.place
FROM race_results rr
JOIN horses h ON h.id = rr.horse_id
JOIN races r ON r.id = rr.race_id
JOIN jockeys j ON j.id = rr.jockey_id
WHERE h.id = 1
ORDER BY r.race_date DESC, r.race_time DESC;


-- =========================================================
-- 3. Список скачек, в которых принимал участие заданный жокей
--
-- Для проверки:
-- jockey_id = 2
-- =========================================================

SELECT
    j.id AS jockey_id,
    j.full_name AS jockey_full_name,
    r.id AS race_id,
    r.title AS race_title,
    r.hippodrome,
    r.race_date,
    r.race_time,
    r.prize_amount,
    r.status,
    h.nickname AS horse_nickname,
    rr.place
FROM race_results rr
JOIN jockeys j ON j.id = rr.jockey_id
JOIN races r ON r.id = rr.race_id
JOIN horses h ON h.id = rr.horse_id
WHERE j.id = 2
ORDER BY r.race_date DESC, r.race_time DESC;


-- =========================================================
-- 4. Лошадь или лошади, занявшие больше всего призовых мест
--
-- Если несколько лошадей имеют одинаковый максимум,
-- возвращаются все.
--
-- Призовые места: place <= 3
-- Отменённые скачки не учитываются.
-- =========================================================

WITH horse_prize_counts AS (
    SELECT
        h.id AS horse_id,
        h.nickname AS horse_nickname,
        o.name AS owner_name,
        COUNT(*) AS prize_places_count
    FROM race_results rr
    JOIN races r ON r.id = rr.race_id
    JOIN horses h ON h.id = rr.horse_id
    JOIN owners o ON o.id = h.owner_id
    WHERE rr.place <= 3
      AND r.status = 'completed'
    GROUP BY h.id, h.nickname, o.name
),
ranked_horses AS (
    SELECT
        horse_id,
        horse_nickname,
        owner_name,
        prize_places_count,
        RANK() OVER (ORDER BY prize_places_count DESC) AS rank_position
    FROM horse_prize_counts
)
SELECT
    horse_id,
    horse_nickname,
    owner_name,
    prize_places_count
FROM ranked_horses
WHERE rank_position = 1
ORDER BY horse_nickname;


-- =========================================================
-- 5. Жокей или жокеи, занявшие больше всего призовых мест
--
-- Если несколько жокеев имеют одинаковый максимум,
-- возвращаются все.
--
-- Призовые места: place <= 3
-- Отменённые скачки не учитываются.
-- =========================================================

WITH jockey_prize_counts AS (
    SELECT
        j.id AS jockey_id,
        j.full_name AS jockey_full_name,
        COUNT(*) AS prize_places_count
    FROM race_results rr
    JOIN races r ON r.id = rr.race_id
    JOIN jockeys j ON j.id = rr.jockey_id
    WHERE rr.place <= 3
      AND r.status = 'completed'
    GROUP BY j.id, j.full_name
),
ranked_jockeys AS (
    SELECT
        jockey_id,
        jockey_full_name,
        prize_places_count,
        RANK() OVER (ORDER BY prize_places_count DESC) AS rank_position
    FROM jockey_prize_counts
)
SELECT
    jockey_id,
    jockey_full_name,
    prize_places_count
FROM ranked_jockeys
WHERE rank_position = 1
ORDER BY jockey_full_name;


-- =========================================================
-- 6. На каком ипподроме чаще всего проводились скачки
--
-- В продуктовой логике cancelled не учитываем.
-- planned можно учитывать или не учитывать в зависимости от смысла.
--
-- Здесь считаем только completed,
-- чтобы статистика отражала реально проведённые скачки.
-- =========================================================

WITH hippodrome_counts AS (
    SELECT
        hippodrome,
        COUNT(*) AS races_count
    FROM races
    WHERE status = 'completed'
    GROUP BY hippodrome
),
ranked_hippodromes AS (
    SELECT
        hippodrome,
        races_count,
        RANK() OVER (ORDER BY races_count DESC) AS rank_position
    FROM hippodrome_counts
)
SELECT
    hippodrome,
    races_count
FROM ranked_hippodromes
WHERE rank_position = 1
ORDER BY hippodrome;


-- =========================================================
-- 6.1. Альтернативная версия:
--      самый популярный ипподром по всем скачкам,
--      кроме отменённых
--
-- Можно использовать, если преподаватель считает,
-- что planned тоже является запланированным проведением.
-- =========================================================

WITH hippodrome_counts AS (
    SELECT
        hippodrome,
        COUNT(*) AS races_count
    FROM races
    WHERE status <> 'cancelled'
    GROUP BY hippodrome
),
ranked_hippodromes AS (
    SELECT
        hippodrome,
        races_count,
        RANK() OVER (ORDER BY races_count DESC) AS rank_position
    FROM hippodrome_counts
)
SELECT
    hippodrome,
    races_count
FROM ranked_hippodromes
WHERE rank_position = 1
ORDER BY hippodrome;


-- =========================================================
-- 7. Все лошади заданного владельца
--
-- Для проверки:
-- owner_id = 1
-- =========================================================

SELECT
    o.id AS owner_id,
    o.name AS owner_name,
    h.id AS horse_id,
    h.nickname,
    h.color,
    h.age,
    h.birth_place,
    h.stable_location,
    h.is_active
FROM owners o
JOIN horses h ON h.owner_id = o.id
WHERE o.id = 1
ORDER BY h.nickname;


-- =========================================================
-- 8. Активные лошади заданного владельца
--
-- Это удобно для личного кабинета владельца.
-- =========================================================

SELECT
    o.id AS owner_id,
    o.name AS owner_name,
    h.id AS horse_id,
    h.nickname,
    h.color,
    h.age,
    h.birth_place,
    h.stable_location
FROM owners o
JOIN horses h ON h.owner_id = o.id
WHERE o.id = 1
  AND h.is_active = TRUE
ORDER BY h.nickname;


-- =========================================================
-- 9. История выступлений конкретной лошади
--
-- Для проверки:
-- horse_id = 1
-- =========================================================

SELECT
    h.id AS horse_id,
    h.nickname AS horse_nickname,
    r.title AS race_title,
    r.hippodrome,
    r.race_date,
    r.race_time,
    j.full_name AS jockey_full_name,
    rr.place,
    CASE
        WHEN rr.place = 1 THEN 'Победа'
        WHEN rr.place BETWEEN 2 AND 3 THEN 'Призовое место'
        ELSE 'Участие'
    END AS result_type
FROM race_results rr
JOIN horses h ON h.id = rr.horse_id
JOIN races r ON r.id = rr.race_id
JOIN jockeys j ON j.id = rr.jockey_id
WHERE h.id = 1
  AND r.status = 'completed'
ORDER BY r.race_date DESC, r.race_time DESC;


-- =========================================================
-- 10. История выступлений конкретного жокея
--
-- Для проверки:
-- jockey_id = 2
-- =========================================================

SELECT
    j.id AS jockey_id,
    j.full_name AS jockey_full_name,
    r.title AS race_title,
    r.hippodrome,
    r.race_date,
    r.race_time,
    h.nickname AS horse_nickname,
    rr.place,
    CASE
        WHEN rr.place = 1 THEN 'Победа'
        WHEN rr.place BETWEEN 2 AND 3 THEN 'Призовое место'
        ELSE 'Участие'
    END AS result_type
FROM race_results rr
JOIN jockeys j ON j.id = rr.jockey_id
JOIN races r ON r.id = rr.race_id
JOIN horses h ON h.id = rr.horse_id
WHERE j.id = 2
  AND r.status = 'completed'
ORDER BY r.race_date DESC, r.race_time DESC;


-- =========================================================
-- 11. Рейтинг лошадей по количеству призовых мест
-- =========================================================

SELECT
    h.id AS horse_id,
    h.nickname AS horse_nickname,
    o.name AS owner_name,
    COUNT(*) FILTER (WHERE rr.place = 1) AS wins_count,
    COUNT(*) FILTER (WHERE rr.place <= 3) AS prize_places_count,
    COUNT(*) AS total_races_count
FROM horses h
JOIN owners o ON o.id = h.owner_id
LEFT JOIN race_results rr ON rr.horse_id = h.id
LEFT JOIN races r ON r.id = rr.race_id
WHERE r.status = 'completed' OR r.id IS NULL
GROUP BY h.id, h.nickname, o.name
ORDER BY prize_places_count DESC, wins_count DESC, horse_nickname;


-- =========================================================
-- 12. Рейтинг жокеев по количеству призовых мест
-- =========================================================

SELECT
    j.id AS jockey_id,
    j.full_name AS jockey_full_name,
    COUNT(*) FILTER (WHERE rr.place = 1) AS wins_count,
    COUNT(*) FILTER (WHERE rr.place <= 3) AS prize_places_count,
    COUNT(*) AS total_races_count
FROM jockeys j
LEFT JOIN race_results rr ON rr.jockey_id = j.id
LEFT JOIN races r ON r.id = rr.race_id
WHERE r.status = 'completed' OR r.id IS NULL
GROUP BY j.id, j.full_name
ORDER BY prize_places_count DESC, wins_count DESC, jockey_full_name;


-- =========================================================
-- 13. Статистика владельца
--
-- Для проверки:
-- owner_id = 1
-- =========================================================

SELECT
    o.id AS owner_id,
    o.name AS owner_name,
    COUNT(DISTINCT h.id) AS horses_count,
    COUNT(rr.*) AS total_participations_count,
    COUNT(rr.*) FILTER (WHERE rr.place = 1) AS wins_count,
    COUNT(rr.*) FILTER (WHERE rr.place <= 3) AS prize_places_count
FROM owners o
LEFT JOIN horses h ON h.owner_id = o.id
LEFT JOIN race_results rr ON rr.horse_id = h.id
LEFT JOIN races r ON r.id = rr.race_id
WHERE o.id = 1
  AND (r.status = 'completed' OR r.id IS NULL)
GROUP BY o.id, o.name;


-- =========================================================
-- 14. Рейтинг владельцев по призовым местам их лошадей
-- =========================================================

SELECT
    o.id AS owner_id,
    o.name AS owner_name,
    COUNT(DISTINCT h.id) AS horses_count,
    COUNT(rr.*) FILTER (WHERE rr.place = 1) AS wins_count,
    COUNT(rr.*) FILTER (WHERE rr.place <= 3) AS prize_places_count,
    COUNT(rr.*) AS total_participations_count
FROM owners o
LEFT JOIN horses h ON h.owner_id = o.id
LEFT JOIN race_results rr ON rr.horse_id = h.id
LEFT JOIN races r ON r.id = rr.race_id
WHERE r.status = 'completed' OR r.id IS NULL
GROUP BY o.id, o.name
ORDER BY prize_places_count DESC, wins_count DESC, owner_name;


-- =========================================================
-- 15. Скачки за период
--
-- Для проверки:
-- с '2025-01-01' по '2025-12-31'
-- =========================================================

SELECT
    id AS race_id,
    title,
    hippodrome,
    race_date,
    race_time,
    prize_amount,
    status
FROM races
WHERE race_date BETWEEN DATE '2025-01-01' AND DATE '2025-12-31'
ORDER BY race_date, race_time;


-- =========================================================
-- 16. Dashboard summary
--
-- Основные показатели для главной страницы backend/API.
-- =========================================================

SELECT
    (SELECT COUNT(*) FROM races WHERE status = 'completed') AS completed_races_count,
    (SELECT COUNT(*) FROM races WHERE status = 'planned') AS planned_races_count,
    (SELECT COUNT(*) FROM horses WHERE is_active = TRUE) AS active_horses_count,
    (SELECT COUNT(*) FROM jockeys WHERE is_active = TRUE) AS active_jockeys_count,
    (SELECT COUNT(*) FROM owners) AS owners_count,
    (SELECT COUNT(*) FROM users WHERE is_active = TRUE) AS active_users_count;


-- =========================================================
-- 17. Последние результаты скачек
-- =========================================================

SELECT
    r.title AS race_title,
    r.hippodrome,
    r.race_date,
    r.race_time,
    h.nickname AS horse_nickname,
    j.full_name AS jockey_full_name,
    rr.place
FROM race_results rr
JOIN races r ON r.id = rr.race_id
JOIN horses h ON h.id = rr.horse_id
JOIN jockeys j ON j.id = rr.jockey_id
WHERE r.status = 'completed'
ORDER BY r.race_date DESC, r.race_time DESC, rr.place
LIMIT 20;


-- =========================================================
-- 18. Проверка мягкого удаления лошади
--
-- Вместо DELETE используем UPDATE.
--
-- Пример:
-- horse_id = 5
-- =========================================================

UPDATE horses
SET is_active = FALSE,
    deleted_at = CURRENT_TIMESTAMP
WHERE id = 5;


-- Проверка, что лошадь скрыта из активного списка,
-- но её исторические результаты остались.

SELECT
    h.id,
    h.nickname,
    h.is_active,
    h.deleted_at,
    r.title AS race_title,
    rr.place
FROM horses h
LEFT JOIN race_results rr ON rr.horse_id = h.id
LEFT JOIN races r ON r.id = rr.race_id
WHERE h.id = 5;


-- =========================================================
-- 19. Вернуть лошадь обратно в активные
-- Чтобы после теста не портить seed-данные.
-- =========================================================

UPDATE horses
SET is_active = TRUE,
    deleted_at = NULL
WHERE id = 5;


-- =========================================================
-- 20. Пример проверки ограничения:
-- нельзя добавить двух участников с одинаковым местом
--
-- Этот INSERT должен завершиться ошибкой,
-- потому что в race_id = 1 уже есть place = 1.
--
-- Раскомментировать только для проверки.
-- =========================================================

-- INSERT INTO race_results (race_id, horse_id, jockey_id, place)
-- VALUES (1, 5, 5, 1);


-- =========================================================
-- 21. Пример проверки ограничения:
-- нельзя добавить одного жокея дважды в одну скачку
--
-- Этот INSERT должен завершиться ошибкой,
-- потому что jockey_id = 1 уже участвует в race_id = 1.
--
-- Раскомментировать только для проверки.
-- =========================================================

-- INSERT INTO race_results (race_id, horse_id, jockey_id, place)
-- VALUES (1, 5, 1, 5);


-- =========================================================
-- 22. Пример проверки ограничения:
-- нельзя добавить одну лошадь дважды в одну скачку
--
-- Этот INSERT должен завершиться ошибкой,
-- потому что horse_id = 1 уже участвует в race_id = 1.
--
-- Раскомментировать только для проверки.
-- =========================================================

-- INSERT INTO race_results (race_id, horse_id, jockey_id, place)
-- VALUES (1, 1, 5, 5);