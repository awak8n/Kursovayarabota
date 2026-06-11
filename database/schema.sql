/*
Основные таблицы:
    owners        — владельцы
    horses        — лошади
    jockeys       — жокеи
    races         — скачки
    race_results  — результаты участия
    users         — пользователи системы
    audit_logs    — журнал действий

Связи:
    owners 1 ─── * horses
    races 1 ─── * race_results
    horses 1 ─── * race_results
    jockeys 1 ─── * race_results
    owners 1 ─── * users
    users 1 ─── * audit_logs

Главная таблица — race_results, потому что именно там фиксируется:
    *какая лошадь
    *в какой скачке
    *с каким жокеем
    *какое место заняла
*/

-- =========================================================
-- Horse Racing Information System
-- PostgreSQL schema
-- =========================================================

DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS race_results CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS races CASCADE;
DROP TABLE IF EXISTS jockeys CASCADE;
DROP TABLE IF EXISTS horses CASCADE;
DROP TABLE IF EXISTS owners CASCADE;

DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS race_status CASCADE;
DROP TYPE IF EXISTS owner_type CASCADE;

-- =========================================================
-- ENUM types
-- =========================================================

CREATE TYPE owner_type AS ENUM (
    'person',
    'organization'
);

CREATE TYPE user_role AS ENUM (
    'admin',
    'operator',
    'owner',
    'viewer'
);

CREATE TYPE race_status AS ENUM (
    'planned',
    'completed',
    'cancelled'
);

-- =========================================================
-- Owners
-- =========================================================

CREATE TABLE owners (
    id SERIAL PRIMARY KEY,

    name VARCHAR(255) NOT NULL,
    type owner_type NOT NULL DEFAULT 'person',

    email VARCHAR(255),
    phone VARCHAR(50),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT owners_name_not_empty CHECK (LENGTH(TRIM(name)) > 0)
);

-- =========================================================
-- Horses
-- =========================================================

CREATE TABLE horses (
    id SERIAL PRIMARY KEY,

    nickname VARCHAR(255) NOT NULL,
    color VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL,

    birth_place VARCHAR(255),
    stable_location VARCHAR(255),

    owner_id INTEGER NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    deleted_at TIMESTAMP,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_horses_owner
        FOREIGN KEY (owner_id)
        REFERENCES owners(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT horses_nickname_not_empty CHECK (LENGTH(TRIM(nickname)) > 0),
    CONSTRAINT horses_color_not_empty CHECK (LENGTH(TRIM(color)) > 0),
    CONSTRAINT horses_age_valid CHECK (age > 0 AND age < 50)
);

-- =========================================================
-- Jockeys
-- =========================================================

CREATE TABLE jockeys (
    id SERIAL PRIMARY KEY,

    full_name VARCHAR(255) NOT NULL,
    age INTEGER NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT jockeys_full_name_not_empty CHECK (LENGTH(TRIM(full_name)) > 0),
    CONSTRAINT jockeys_age_valid CHECK (age > 0 AND age < 100)
);

-- =========================================================
-- Races
-- =========================================================

CREATE TABLE races (
    id SERIAL PRIMARY KEY,

    title VARCHAR(255) NOT NULL,
    hippodrome VARCHAR(255) NOT NULL,

    race_date DATE NOT NULL,
    race_time TIME NOT NULL,

    prize_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    status race_status NOT NULL DEFAULT 'planned',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT races_title_not_empty CHECK (LENGTH(TRIM(title)) > 0),
    CONSTRAINT races_hippodrome_not_empty CHECK (LENGTH(TRIM(hippodrome)) > 0),
    CONSTRAINT races_prize_amount_valid CHECK (prize_amount >= 0)
);

-- =========================================================
-- Race results
-- =========================================================

CREATE TABLE race_results (
    race_id INTEGER NOT NULL,
    horse_id INTEGER NOT NULL,
    jockey_id INTEGER NOT NULL,

    place INTEGER NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_race_results
        PRIMARY KEY (race_id, horse_id),

    CONSTRAINT fk_race_results_race
        FOREIGN KEY (race_id)
        REFERENCES races(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_race_results_horse
        FOREIGN KEY (horse_id)
        REFERENCES horses(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_race_results_jockey
        FOREIGN KEY (jockey_id)
        REFERENCES jockeys(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT race_results_place_valid CHECK (place > 0),

    CONSTRAINT race_results_unique_jockey_per_race
        UNIQUE (race_id, jockey_id),

    CONSTRAINT race_results_unique_place_per_race
        UNIQUE (race_id, place)
);

-- =========================================================
-- Users
-- =========================================================

CREATE TABLE users (
    id SERIAL PRIMARY KEY,

    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    role user_role NOT NULL DEFAULT 'viewer',

    owner_id INTEGER,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_users_owner
        FOREIGN KEY (owner_id)
        REFERENCES owners(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,

    CONSTRAINT users_username_not_empty CHECK (LENGTH(TRIM(username)) > 0),

    CONSTRAINT users_owner_role_check CHECK (
        (role = 'owner' AND owner_id IS NOT NULL)
        OR
        (role <> 'owner' AND owner_id IS NULL)
    )
);

-- =========================================================
-- Audit logs
-- =========================================================

CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,

    user_id INTEGER,

    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id INTEGER,
    details JSONB,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_audit_logs_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,

    CONSTRAINT audit_logs_action_not_empty CHECK (LENGTH(TRIM(action)) > 0),
    CONSTRAINT audit_logs_entity_type_not_empty CHECK (LENGTH(TRIM(entity_type)) > 0)
);

-- =========================================================
-- Indexes
-- =========================================================

CREATE INDEX idx_horses_owner_id
    ON horses(owner_id);

CREATE INDEX idx_horses_is_active
    ON horses(is_active);

CREATE INDEX idx_races_date
    ON races(race_date);

CREATE INDEX idx_races_hippodrome
    ON races(hippodrome);

CREATE INDEX idx_races_status
    ON races(status);

CREATE INDEX idx_race_results_race_id
    ON race_results(race_id);

CREATE INDEX idx_race_results_horse_id
    ON race_results(horse_id);

CREATE INDEX idx_race_results_jockey_id
    ON race_results(jockey_id);

CREATE INDEX idx_race_results_place
    ON race_results(place);

CREATE INDEX idx_users_role
    ON users(role);

CREATE INDEX idx_users_owner_id
    ON users(owner_id);

CREATE INDEX idx_audit_logs_user_id
    ON audit_logs(user_id);

CREATE INDEX idx_audit_logs_entity
    ON audit_logs(entity_type, entity_id);

-- =========================================================
-- updated_at trigger
-- =========================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_owners_updated_at
BEFORE UPDATE ON owners
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_horses_updated_at
BEFORE UPDATE ON horses
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_jockeys_updated_at
BEFORE UPDATE ON jockeys
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_races_updated_at
BEFORE UPDATE ON races
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_race_results_updated_at
BEFORE UPDATE ON race_results
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();