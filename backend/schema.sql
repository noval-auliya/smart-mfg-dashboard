-- PostgreSQL schema for smartmfg

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at timestamptz default now()
);

CREATE TABLE IF NOT EXISTS machines (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  location TEXT,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

CREATE TABLE IF NOT EXISTS operators (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  employee_code TEXT UNIQUE
);

-- create enum type if not exists (safe)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'machine_status') THEN
    CREATE TYPE machine_status AS ENUM ('RUNNING', 'IDLE', 'MAINTENANCE', 'ERROR');
  END IF;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- table for raw readings
CREATE TABLE IF NOT EXISTS machine_readings (
  id BIGSERIAL PRIMARY KEY,
  machine_id INTEGER REFERENCES machines(id) ON DELETE CASCADE,
  ts timestamptz NOT NULL DEFAULT now(),
  items_per_minute INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('RUNNING','IDLE','MAINTENANCE','ERROR')),
  temperature NUMERIC(5,2),
  operator_id INTEGER REFERENCES operators(id),
  operator_name TEXT,
  created_at timestamptz default now()
);
CREATE INDEX IF NOT EXISTS idx_machine_readings_machine_ts ON machine_readings(machine_id, ts);

-- aggregated metrics per shift
CREATE TABLE IF NOT EXISTS shift_aggregates (
  id BIGSERIAL PRIMARY KEY,
  shift_date DATE NOT NULL,
  shift_name TEXT NOT NULL CHECK (shift_name IN ('A','B','C')),
  machine_id INTEGER REFERENCES machines(id) ON DELETE CASCADE,
  items_produced INTEGER NOT NULL DEFAULT 0,
  avg_temperature NUMERIC(5,2),
  samples_count INTEGER NOT NULL DEFAULT 0,
  runtime_minutes INTEGER NOT NULL DEFAULT 0,
  downtime_minutes INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT unique_shift_agg UNIQUE (shift_date, shift_name, machine_id)
);
