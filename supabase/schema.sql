-- OBMEP Central de Estudos — Supabase schema
-- Run this in the Supabase SQL editor once.
-- The app talks to the DB ONLY via the server (service-role key), so RLS is
-- deny-all: the service role bypasses RLS, and no anon key is ever shipped.

create extension if not exists pgcrypto;

create table if not exists classes (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  ano              int,
  teacher_pin_hash text not null,          -- scrypt hash (set via admin seed)
  created_at       timestamptz not null default now()
);

create table if not exists students (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references classes(id) on delete cascade,
  name        text not null,
  pin_hash    text,                        -- null until the student claims the name
  claimed_at  timestamptz,
  created_at  timestamptz not null default now(),
  unique (class_id, name)
);
create index if not exists students_class_idx on students(class_id);

create table if not exists progress (
  student_id  uuid not null references students(id) on delete cascade,
  item_key    text not null,               -- e.g. "q:1-2023-5" | "exam:2024-f2-n1:p"
  done        boolean not null default true,
  updated_at  timestamptz not null default now(),
  primary key (student_id, item_key)
);
create index if not exists progress_student_idx on progress(student_id);

-- Deny-all RLS. Only the service role (server) can read/write.
alter table classes  enable row level security;
alter table students enable row level security;
alter table progress enable row level security;

-- Environment variables the Vercel app expects (Project Settings → Env):
--   OBMEP_SUPABASE_URL          e.g. https://xxxx.supabase.co
--   OBMEP_SUPABASE_SERVICE_KEY  the service_role key (SECRET, server-only)
--   OBMEP_SESSION_SECRET        any long random string (signs session cookies)
--   OBMEP_ADMIN_SECRET          any long random string (guards /api/obmep/admin/seed)
--
-- Seed a class + roster with:
--   POST /api/obmep/admin/seed
--   { "secret": "<OBMEP_ADMIN_SECRET>",
--     "class": { "name": "Turma 9A", "ano": 2026, "teacherPin": "4821" },
--     "students": ["Ana Silva", "Bruno Costa", "Carla Dias"] }
