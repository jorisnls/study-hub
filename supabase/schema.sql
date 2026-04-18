-- StudyHub schema. Run this in the Supabase SQL editor.

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null,
  created_at timestamptz not null default now()
);

do $$ begin
  create type deadline_type as enum ('übung','klausur','projekt','abgabe','sonstiges');
exception when duplicate_object then null; end $$;

create table if not exists public.deadlines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  type deadline_type not null,
  due_date timestamptz not null,
  notes text,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists deadlines_user_due_idx
  on public.deadlines(user_id, due_date);

alter table public.courses enable row level security;
alter table public.deadlines enable row level security;

drop policy if exists "own courses" on public.courses;
create policy "own courses" on public.courses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own deadlines" on public.deadlines;
create policy "own deadlines" on public.deadlines
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
