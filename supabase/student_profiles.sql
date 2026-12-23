-- MODU Classroom-Safe Student Profiles Schema
-- Run this SQL in your Supabase Dashboard -> SQL Editor (Seoul project).

create extension if not exists pgcrypto;

create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  nickname text not null unique check (nickname = lower(nickname)),
  passcode_hash text not null,
  grade int not null default 3 check (grade between 3 and 6),
  publisher text not null default 'all',
  saved_words jsonb not null default '{"collections": []}'::jsonb,
  progress jsonb not null default '{}'::jsonb,
  failed_attempts int not null default 0,
  locked_until timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep updated_at current automatically
create or replace function public.set_student_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_student_profiles_updated_at on public.student_profiles;
create trigger trg_student_profiles_updated_at
  before update on public.student_profiles
  for each row
  execute function public.set_student_profiles_updated_at();

-- Enable Row Level Security with NO public/anon policies so only
-- server-side API routes using the secret key (sb_secret_...) can read or write.
alter table public.student_profiles enable row level security;

revoke all on public.student_profiles from anon, authenticated;

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.student_profiles to service_role;
