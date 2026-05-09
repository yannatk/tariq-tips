-- Tariq Tips — Supabase Schema
-- Run this in the Supabase SQL Editor

-- Competitions
create table if not exists competitions (
  id integer primary key,
  name text not null,
  code text not null,
  logo_url text,
  created_at timestamptz default now()
);

-- Matches (cached from football-data.org)
create table if not exists matches (
  id integer primary key,
  competition_id integer references competitions(id) on delete cascade,
  competition_name text not null,
  competition_code text not null,
  home_team text not null,
  away_team text not null,
  home_logo text,
  away_logo text,
  match_date timestamptz not null,
  status text not null default 'SCHEDULED',
  home_score integer,
  away_score integer,
  cached_at timestamptz default now()
);

create index if not exists matches_date_idx on matches (match_date);
create index if not exists matches_competition_idx on matches (competition_id);

-- Pronostics (user predictions)
create table if not exists pronostics (
  id bigserial primary key,
  match_id integer not null references matches(id) on delete cascade,
  comment text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(match_id)
);

-- Auto-update updated_at on pronostics
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create or replace trigger pronostics_updated_at
  before update on pronostics
  for each row execute function update_updated_at();

-- RLS: allow full public access (personal app, no auth)
alter table competitions enable row level security;
alter table matches enable row level security;
alter table pronostics enable row level security;

create policy "public read competitions" on competitions for select using (true);
create policy "public write competitions" on competitions for insert with check (true);
create policy "public update competitions" on competitions for update using (true);

create policy "public read matches" on matches for select using (true);
create policy "public write matches" on matches for insert with check (true);
create policy "public update matches" on matches for update using (true);

create policy "public read pronostics" on pronostics for select using (true);
create policy "public write pronostics" on pronostics for insert with check (true);
create policy "public update pronostics" on pronostics for update using (true);
create policy "public delete pronostics" on pronostics for delete using (true);
