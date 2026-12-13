begin;

-- This migration can also run on the deployed demo, where the support migration
-- may not have been applied yet. Install the narrow RPC before closing table writes.
create table if not exists public.report_support (
  report_id uuid not null references public.reports(id) on delete cascade,
  browser_id uuid not null,
  primary key (report_id, browser_id)
);
alter table public.report_support enable row level security;
revoke all on public.report_support from public, anon, authenticated;

-- Store the desired state so retries and duplicate requests cannot change the count twice.
create or replace function public.change_report_support(target_report_id uuid, voter_browser_id uuid, supported boolean)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_votes integer;
  changed boolean;
begin
  if voter_browser_id is null or supported is null then
    raise exception 'Missing support parameters' using errcode = '22023';
  end if;

  select upvotes into current_votes
  from public.reports where id = target_report_id for update;
  if not found then
    raise exception 'Report not found' using errcode = 'P0002';
  end if;

  if supported then
    insert into public.report_support (report_id, browser_id)
    values (target_report_id, voter_browser_id)
    on conflict do nothing;
    changed := found;
  else
    delete from public.report_support where report_id = target_report_id and browser_id = voter_browser_id;
    changed := found;
  end if;

  if changed then
    update public.reports
    set upvotes = greatest(0, coalesce(current_votes, 0) + case when supported then 1 else -1 end)
    where id = target_report_id returning upvotes into current_votes;
  end if;

  return coalesce(current_votes, 0);
end;
$$;

revoke execute on function public.change_report_support(uuid, uuid, boolean) from public;
grant execute on function public.change_report_support(uuid, uuid, boolean) to anon, authenticated;

-- Retire the old increment-only RPC so support goes through the browser ledger.
do $$
begin
  if to_regprocedure('public.upvote_report(uuid)') is not null then
    revoke execute on function public.upvote_report(uuid) from public, anon, authenticated;
  end if;
end;
$$;

alter table public.reports enable row level security;
revoke all privileges on table public.reports from public, anon, authenticated;

-- Replace only reports policies and explicit column grants. Older demo policies
-- must not be able to widen any of the permissions below.
do $$
declare
  existing_policy record;
  columns text;
begin
  select string_agg(format('%I', attname), ', ' order by attnum)
  into columns
  from pg_catalog.pg_attribute
  where attrelid = 'public.reports'::regclass and attnum > 0 and not attisdropped;
  execute format('revoke all privileges (%s) on table public.reports from public, anon, authenticated', columns);

  for existing_policy in
    select policyname from pg_catalog.pg_policies where schemaname = 'public' and tablename = 'reports'
  loop
    execute format('drop policy %I on public.reports', existing_policy.policyname);
  end loop;
end;
$$;

grant select (id, type, category, title, neighborhood, lat, lng, image_url,
              resolved_image_url, status, upvotes, created_at)
on public.reports to anon, authenticated;
grant insert (type, category, title, description, neighborhood, lat, lng, image_url, status, upvotes)
on public.reports to anon, authenticated;
grant select (description), update (status, resolved_image_url), delete
on public.reports to authenticated;

create policy "read_public_report_cards" on public.reports
  for select to anon using (true);

create policy "submit_citizen_report" on public.reports
  for insert to anon, authenticated with check (
    type in ('ariza', 'kayip_buluntu', 'sokak_hayvani', 'baskan_burada')
    and status = 'Alındı' and upvotes = 1
    and length(trim(title)) between 1 and 150
    and length(trim(description)) between 1 and 3000
    and length(trim(category)) between 1 and 80
    and length(trim(neighborhood)) between 1 and 80
    and lat between -90 and 90 and lng between -180 and 180
    and (image_url is null or image_url ~ '^https://gmfqikqpyaqxjzkghvee[.]supabase[.]co/storage/v1/object/public/bildirimler/[0-9a-f-]{36}[.][a-zA-Z0-9]+$')
  );

create policy "staff_read_reports" on public.reports
  for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'municipal_admin');

create policy "staff_update_resolution" on public.reports
  for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'municipal_admin')
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'municipal_admin'
    and status in ('Alındı', 'İnceleniyor', 'Saha Ekibinde', 'Çözüldü')
    and (resolved_image_url is null or resolved_image_url ~ '^https://gmfqikqpyaqxjzkghvee[.]supabase[.]co/storage/v1/object/public/bildirimler/[0-9a-f-]{36}[.][a-zA-Z0-9]+$')
  );

create policy "staff_delete_report" on public.reports
  for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'municipal_admin');

do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'reports'
  ) then
    alter publication supabase_realtime add table public.reports (id, status, upvotes, resolved_image_url);
  end if;
end;
$$;

-- Polls and Storage keep their existing access rules. The administrator uploads
-- a solution image to the existing bucket before updating the report.
commit;
