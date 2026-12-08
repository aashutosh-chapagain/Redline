-- Mirrors src/db/schema.ts's reports/photos tables, minus the phone-only
-- sync-lifecycle fields (status, sync_attempts, last_error, synced_at,
-- local_uri, upload_status, next_sync_attempt_at) — the server has no
-- status column; sync state lives only on the phone (CLAUDE.md).
create table public.reports (
  id uuid primary key,
  type text not null check (type in ('incident', 'inspection')),
  site_id uuid not null references public.sites (id),
  user_id uuid not null references auth.users (id),

  category text check (
    category in (
      'Injury', 'Near miss', 'Hazard', 'Equipment or property damage',
      'Vehicle or mobile plant', 'Environmental', 'Fire', 'Other'
    )
  ),
  severity text check (severity in ('Low', 'Medium', 'High', 'Critical')),
  people_involved text,

  area text,
  inspection_result text check (inspection_result in ('no_issues', 'issues_found')),

  occurred_at timestamptz not null,
  description text,

  latitude double precision,
  longitude double precision,
  location_accuracy_m double precision,
  location_text text,

  suggested_category text check (
    suggested_category in (
      'Injury', 'Near miss', 'Hazard', 'Equipment or property damage',
      'Vehicle or mobile plant', 'Environmental', 'Fire', 'Other'
    )
  ),
  suggestion_confidence double precision,
  model_version text,

  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table public.photos (
  id uuid primary key,
  report_id uuid not null references public.reports (id) on delete cascade,
  remote_path text not null,
  width integer,
  height integer,
  brightness_score double precision,
  sharpness_score double precision,
  low_quality boolean not null default false,
  created_at timestamptz not null
);

grant select, insert, update on public.reports to authenticated;
grant select, insert, update on public.photos to authenticated;

alter table public.reports enable row level security;
alter table public.photos enable row level security;

-- Workers write and read only their own reports.
create policy "Workers can insert their own reports" on public.reports for insert to authenticated
with check (user_id = auth.uid ());

create policy "Workers can update their own reports" on public.reports for update to authenticated
using (user_id = auth.uid ())
with check (user_id = auth.uid ());

create policy "Workers can read their own reports" on public.reports for select to authenticated
using (user_id = auth.uid ());

-- Supervisors read reports for their assigned sites.
create policy "Supervisors can read reports for their sites" on public.reports for select to authenticated
using (
  exists (
    select 1
    from public.profiles
    where
      profiles.id = auth.uid ()
      and profiles.role = 'supervisor'
      and reports.site_id = any (profiles.site_ids)
  )
);

-- Photos inherit their report's ownership — a photo is only writable/
-- readable by whoever owns the report it belongs to.
create policy "Workers can insert photos on their own reports" on public.photos for insert to authenticated
with check (
  exists (
    select 1
    from public.reports
    where
      reports.id = photos.report_id
      and reports.user_id = auth.uid ()
  )
);

create policy "Workers can update photos on their own reports" on public.photos for update to authenticated
using (
  exists (
    select 1
    from public.reports
    where
      reports.id = photos.report_id
      and reports.user_id = auth.uid ()
  )
);

create policy "Workers can read photos on their own reports" on public.photos for select to authenticated
using (
  exists (
    select 1
    from public.reports
    where
      reports.id = photos.report_id
      and reports.user_id = auth.uid ()
  )
);

create policy "Supervisors can read photos for their sites" on public.photos for select to authenticated
using (
  exists (
    select 1
    from public.reports
    join public.profiles on profiles.id = auth.uid ()
    where
      reports.id = photos.report_id
      and profiles.role = 'supervisor'
      and reports.site_id = any (profiles.site_ids)
  )
);

-- Storage: one private bucket, each worker scoped to a folder named after
-- their own auth uid (e.g. "<user_id>/<photo_id>.jpg"). NOTE: unlike the
-- public-schema grants above (needed because tables made via the SQL
-- editor don't get them automatically), storage.objects/storage.buckets
-- are Supabase-managed system tables that should already carry the right
-- base grants — this follows Supabase's documented storage RLS pattern but
-- hasn't been tested against the live project yet. If uploads 403, check
-- this first.
insert into storage.buckets (id, name, public)
values ('report-photos', 'report-photos', false)
on conflict (id) do nothing;

create policy "Workers can upload their own report photos" on storage.objects for insert to authenticated
with check (
  bucket_id = 'report-photos'
  and (storage.foldername (name)) [1] = auth.uid ()::text
);

create policy "Workers can read their own report photos" on storage.objects for select to authenticated
using (
  bucket_id = 'report-photos'
  and (storage.foldername (name)) [1] = auth.uid ()::text
);
