-- NEXUS · esquema inicial
-- Todas las tablas pertenecen a un usuario (user_id) y están protegidas con RLS.

create extension if not exists pgcrypto;

-- ───────────── utilidades ─────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ───────────── tipos ─────────────
create type public.priority as enum ('low', 'medium', 'high', 'urgent');
create type public.task_status as enum ('pending', 'in_progress', 'done');
create type public.project_status as enum ('idea', 'planned', 'active', 'paused', 'done', 'archived');
create type public.assessment_kind as enum ('exam', 'assignment', 'practice', 'project', 'other');
create type public.tx_kind as enum ('income', 'expense');
create type public.goal_period as enum ('daily', 'weekly', 'monthly', 'yearly');

-- ───────────── perfil y ajustes ─────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  avatar_url text,
  timezone text not null default 'Europe/Madrid',
  currency text not null default 'EUR' check (char_length(currency) = 3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  accent text not null default 'indigo' check (char_length(accent) <= 20),
  dashboard_layout jsonb not null default '[]'::jsonb,
  preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- crea perfil + ajustes al registrarse
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  insert into public.user_settings (user_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────── etiquetas ─────────────
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  color text not null default 'gray',
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

-- ───────────── académico ─────────────
create table public.teachers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  code text check (char_length(code) <= 20),
  course text check (char_length(course) <= 40),
  color text not null default 'indigo',
  teacher_id uuid references public.teachers(id) on delete set null,
  hours int check (hours >= 0),
  pass_mark numeric(4,2) not null default 5 check (pass_mark between 0 and 10),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  kind public.assessment_kind not null default 'assignment',
  title text not null check (char_length(title) between 1 and 200),
  description text,
  due_at timestamptz,
  weight numeric(5,2) not null default 0 check (weight between 0 and 100),
  grade numeric(4,2) check (grade between 0 and 10),
  submitted boolean not null default false,
  reminder_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  url text,
  created_at timestamptz not null default now()
);

-- ───────────── proyectos ─────────────
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text,
  icon text default 'folder',
  image_path text,
  color text not null default 'indigo',
  status public.project_status not null default 'planned',
  priority public.priority not null default 'medium',
  start_date date,
  end_date date,
  technologies text[] not null default '{}',
  notes text,
  subject_id uuid references public.subjects(id) on delete set null,
  position double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create table public.project_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 120),
  url text not null,
  created_at timestamptz not null default now()
);

-- ───────────── tareas ─────────────
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  parent_id uuid references public.tasks(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null check (char_length(title) between 1 and 300),
  description text,
  status public.task_status not null default 'pending',
  priority public.priority not null default 'medium',
  category text check (char_length(category) <= 40),
  due_at timestamptz,
  all_day boolean not null default true,
  recurrence jsonb, -- { "freq": "daily|weekly|monthly|yearly", "interval": 1, "byweekday": [1,3] }
  completed_at timestamptz,
  position double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.task_tags (
  task_id uuid not null references public.tasks(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  primary key (task_id, tag_id)
);

-- ───────────── calendario ─────────────
create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text,
  location text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  all_day boolean not null default false,
  color text not null default 'indigo',
  category text not null default 'personal',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

-- ───────────── objetivos y hábitos ─────────────
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text,
  period public.goal_period not null default 'monthly',
  target numeric not null default 1 check (target > 0),
  progress numeric not null default 0 check (progress >= 0),
  unit text,
  due_date date,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  icon text default 'check',
  color text not null default 'indigo',
  frequency jsonb not null default '{"type":"daily"}'::jsonb,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.habit_logs (
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  primary key (habit_id, day)
);

-- ───────────── notas ─────────────
create table public.note_folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  parent_id uuid references public.note_folders(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now()
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  folder_id uuid references public.note_folders(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null default 'Sin título' check (char_length(title) <= 200),
  content text not null default '',
  pinned boolean not null default false,
  search tsvector generated always as (
    to_tsvector('spanish', coalesce(title, '') || ' ' || coalesce(content, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.note_tags (
  note_id uuid not null references public.notes(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  primary key (note_id, tag_id)
);

-- ───────────── finanzas ─────────────
create table public.fin_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  kind public.tx_kind not null default 'expense',
  icon text default 'tag',
  color text not null default 'gray',
  created_at timestamptz not null default now(),
  unique (user_id, kind, name)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind public.tx_kind not null,
  amount numeric(12,2) not null check (amount > 0),
  category_id uuid references public.fin_categories(id) on delete set null,
  description text check (char_length(description) <= 200),
  occurred_on date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category_id uuid not null references public.fin_categories(id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  amount numeric(12,2) not null check (amount >= 0),
  unique (user_id, category_id, month)
);

create table public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  target numeric(12,2) not null check (target > 0),
  deadline date,
  color text not null default 'emerald',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.savings_contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  goal_id uuid not null references public.savings_goals(id) on delete cascade,
  amount numeric(12,2) not null check (amount <> 0),
  note text,
  occurred_on date not null default current_date,
  created_at timestamptz not null default now()
);

-- ───────────── actividad ─────────────
create table public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  entity text not null,
  entity_id uuid,
  action text not null check (action in ('created', 'updated', 'completed', 'deleted')),
  summary text not null,
  created_at timestamptz not null default now()
);

-- ───────────── índices ─────────────
create index on public.tasks (user_id, status, due_at);
create index on public.tasks (parent_id);
create index on public.tasks (project_id);
create index on public.tasks (subject_id);
create index on public.task_tags (tag_id);
create index on public.task_tags (user_id);
create index on public.subjects (user_id);
create index on public.subjects (teacher_id);
create index on public.teachers (user_id);
create index on public.assessments (user_id, due_at);
create index on public.assessments (subject_id);
create index on public.resources (user_id);
create index on public.resources (subject_id);
create index on public.projects (user_id, status);
create index on public.projects (subject_id);
create index on public.project_links (project_id);
create index on public.project_links (user_id);
create index on public.events (user_id, starts_at);
create index on public.goals (user_id);
create index on public.habits (user_id);
create index on public.habit_logs (user_id, day);
create index on public.note_folders (user_id);
create index on public.note_folders (parent_id);
create index on public.notes (user_id, updated_at desc);
create index on public.notes (folder_id);
create index on public.notes (project_id);
create index on public.notes (subject_id);
create index on public.notes using gin (search);
create index on public.note_tags (tag_id);
create index on public.note_tags (user_id);
create index on public.fin_categories (user_id);
create index on public.transactions (user_id, occurred_on desc);
create index on public.transactions (category_id);
create index on public.budgets (category_id);
create index on public.savings_goals (user_id);
create index on public.savings_contributions (goal_id);
create index on public.savings_contributions (user_id);
create index on public.activity_log (user_id, created_at desc);

-- ───────────── updated_at triggers ─────────────
do $$
declare t text;
begin
  foreach t in array array['profiles','user_settings','teachers','subjects','assessments','projects',
                           'tasks','events','goals','habits','notes','transactions','savings_goals']
  loop
    execute format('create trigger set_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ───────────── RLS ─────────────
alter table public.profiles enable row level security;
create policy "own profile" on public.profiles
  for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

alter table public.user_settings enable row level security;
create policy "own settings" on public.user_settings
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

do $$
declare t text;
begin
  foreach t in array array['tags','teachers','subjects','assessments','resources','projects','project_links',
                           'tasks','task_tags','events','goals','habits','habit_logs','note_folders','notes',
                           'note_tags','fin_categories','transactions','budgets','savings_goals',
                           'savings_contributions','activity_log']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own rows" on public.%I for all to authenticated
                    using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;
