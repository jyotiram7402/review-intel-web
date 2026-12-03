create table if not exists public.analysis_runs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  label text not null,
  source text not null,
  total_reviews integer not null,
  genuine integer not null,
  fake integer not null,
  ai_generated integer not null,
  complaints integer not null,
  report jsonb not null
);

create index if not exists analysis_runs_created_at_idx
  on public.analysis_runs (created_at desc);

alter table public.analysis_runs enable row level security;

create policy "anon can read runs"
  on public.analysis_runs for select
  to anon
  using (true);

create policy "anon can insert runs"
  on public.analysis_runs for insert
  to anon
  with check (true);
