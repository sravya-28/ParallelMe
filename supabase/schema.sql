-- ParallelMe Supabase Schema
-- Run this in your Supabase SQL Editor when connecting Postgres persistence.

create table if not exists public.decisions (
  id text primary key,
  user_id text not null,
  title text not null,
  category text default '',
  context text default '',
  time_horizon text default '',
  clarifications jsonb not null default '[]'::jsonb,
  status text default 'Active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.scenarios (
  id text primary key,
  user_id text not null,
  decision_id text not null references public.decisions(id) on delete cascade,
  title text not null,
  investment text default '',
  time_horizon text default '',
  risk text default '',
  growth_potential text default '',
  summary text default '',
  reasoning text default '',
  assumptions jsonb not null default '[]'::jsonb,
  advantages jsonb not null default '[]'::jsonb,
  disadvantages jsonb not null default '[]'::jsonb,
  challenges jsonb not null default '[]'::jsonb,
  upsides jsonb not null default '[]'::jsonb,
  considerations jsonb not null default '[]'::jsonb,
  milestones jsonb not null default '[]'::jsonb,
  saved boolean not null default false,
  source text not null default 'ai',
  created_at timestamptz not null default now()
);

alter table public.decisions enable row level security;
alter table public.scenarios enable row level security;

create policy "Users manage their own decisions"
  on public.decisions for all
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);

create policy "Users manage their own scenarios"
  on public.scenarios for all
  using (auth.uid()::text = user_id)
  with check (auth.uid()::text = user_id);
