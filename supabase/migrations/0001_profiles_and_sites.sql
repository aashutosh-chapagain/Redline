-- Profiles are seeded by an admin (dashboard or SQL), never written by the
-- app. One row per auth.users row. site_ids is the set of sites a worker is
-- assigned to and can report against; see CLAUDE.md's data model.
create table public.sites (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  latitude double precision not null,
  longitude double precision not null
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null,
  role text not null check (role in ('worker', 'supervisor')),
  site_ids uuid[] not null default '{}'
);

-- Tables created via the SQL editor (rather than the Table Editor UI) don't
-- get the authenticated/anon role grants Supabase normally sets up
-- automatically — without these, RLS policies never even get evaluated;
-- the base privilege check fails first with "permission denied for table".
grant select on public.sites to authenticated;
grant select on public.profiles to authenticated;

alter table public.sites enable row level security;
alter table public.profiles enable row level security;

-- Sites aren't sensitive on their own; any signed-in user can see the list
-- to pick from (US-01, US-25).
create policy "Authenticated users can read sites" on public.sites for select to authenticated
using (true);

-- A worker only ever needs their own profile.
create policy "Users can read their own profile" on public.profiles for select to authenticated
using (id = auth.uid ());
