-- Run this whole file in Supabase Dashboard > SQL Editor.
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  logo_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  team1_id uuid not null references public.teams(id) on delete cascade,
  team2_id uuid not null references public.teams(id) on delete cascade,
  match_date timestamptz,
  stage text not null default 'MATCH',
  score1 integer,
  score2 integer,
  status text not null default 'scheduled' check (status in ('scheduled','completed')),
  created_at timestamptz not null default now(),
  check (team1_id <> team2_id)
);

alter table public.teams enable row level security;
alter table public.matches enable row level security;

-- Anyone can view the tournament.
create policy "Public can read teams" on public.teams
  for select using (true);
create policy "Public can read matches" on public.matches
  for select using (true);

-- Only the one owner account you create below can make changes.
-- Replace OWNER_EMAIL with the exact email used for your Supabase Auth user.
create policy "Owner can insert teams" on public.teams
  for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'OWNER_EMAIL');
create policy "Owner can update teams" on public.teams
  for update to authenticated
  using ((auth.jwt() ->> 'email') = 'OWNER_EMAIL')
  with check ((auth.jwt() ->> 'email') = 'OWNER_EMAIL');
create policy "Owner can delete teams" on public.teams
  for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'OWNER_EMAIL');

create policy "Owner can insert matches" on public.matches
  for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'OWNER_EMAIL');
create policy "Owner can update matches" on public.matches
  for update to authenticated
  using ((auth.jwt() ->> 'email') = 'OWNER_EMAIL')
  with check ((auth.jwt() ->> 'email') = 'OWNER_EMAIL');
create policy "Owner can delete matches" on public.matches
  for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'OWNER_EMAIL');

-- Enable realtime updates for both tables.
do $$ begin
  alter publication supabase_realtime add table public.teams;
exception when duplicate_object then null;
when others then null;
end $$;
do $$ begin
  alter publication supabase_realtime add table public.matches;
exception when duplicate_object then null;
when others then null;
end $$;
