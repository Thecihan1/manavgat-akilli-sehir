begin;

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('su', 'elektrik', 'yol', 'acil')),
  neighborhood text not null check (length(btrim(neighborhood)) between 1 and 80),
  title text not null check (length(btrim(title)) between 1 and 150),
  details text not null check (length(btrim(details)) between 1 and 3000),
  time_window text not null check (length(btrim(time_window)) between 1 and 160),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.announcements enable row level security;
revoke all on public.announcements from public, anon, authenticated;
grant select on public.announcements to anon, authenticated;
grant insert (category, neighborhood, title, details, time_window, is_active),
      update (category, neighborhood, title, details, time_window, is_active),
      delete on public.announcements to authenticated;

drop policy if exists "read_active_announcements" on public.announcements;
create policy "read_active_announcements" on public.announcements
  for select to anon, authenticated using (is_active);

drop policy if exists "staff_manage_announcements" on public.announcements;
create policy "staff_manage_announcements" on public.announcements
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'municipal_admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'municipal_admin');

-- Realtime hides the new row when it becomes inactive. A public, payload-free
-- revision change lets citizen clients re-read the active list in that case.
create table if not exists public.announcement_feed (
  id integer primary key check (id = 1),
  revision bigint not null default 0
);
insert into public.announcement_feed (id) values (1) on conflict do nothing;
alter table public.announcement_feed enable row level security;
revoke all on public.announcement_feed from public, anon, authenticated;
grant select on public.announcement_feed to anon, authenticated;
drop policy if exists "read_announcement_feed" on public.announcement_feed;
create policy "read_announcement_feed" on public.announcement_feed
  for select to anon, authenticated using (true);

create or replace function public.refresh_announcement_feed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (tg_op <> 'INSERT' and old.is_active) or (tg_op <> 'DELETE' and new.is_active) then
    update public.announcement_feed set revision = revision + 1 where id = 1;
  end if;
  return null;
end;
$$;
revoke all on function public.refresh_announcement_feed() from public, anon, authenticated;
drop trigger if exists refresh_announcement_feed on public.announcements;
create trigger refresh_announcement_feed
  after insert or update or delete on public.announcements
  for each row execute function public.refresh_announcement_feed();

do $$
declare
  relation text;
begin
  foreach relation in array array['announcements', 'announcement_feed'] loop
    if not exists (
      select 1 from pg_catalog.pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = relation
    ) then
      execute format('alter publication supabase_realtime add table public.%I', relation);
    end if;
  end loop;
end;
$$;

insert into public.announcements (category, neighborhood, title, details, time_window)
select *
from (values
  ('su', 'Sorgun', 'Örnek — Sorgun su şebekesi bakımı',
    'Titreyengöl Caddesi ve 8101. Sokak için örnek bakım kaydıdır.',
    'Örnek saatler 09.00–13.00'),
  ('elektrik', 'Side', 'Örnek — Side elektrik hattı bakımı',
    'Atatürk Bulvarı ve 1005. Sokak için örnek bakım kaydıdır.',
    'Örnek saatler 10.00–14.00')
) as examples
where not exists (select 1 from public.announcements);

update storage.buckets
set file_size_limit = 2097152,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'bildirimler';

create index if not exists reports_spam_created_at_idx on public.reports (created_at);

create or replace function public.reject_report_spam()
returns trigger
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  checked_at timestamptz;
begin
  -- Count committed rows after taking the lock, including concurrent submissions.
  perform pg_catalog.pg_advisory_xact_lock(48179, 20261215);
  checked_at := pg_catalog.clock_timestamp();

  if exists (
    select 1 from public.reports
    where created_at > checked_at - interval '2 minutes'
      and title = new.title and neighborhood = new.neighborhood
  ) then
    raise exception 'report_duplicate' using errcode = 'P0001';
  end if;

  if exists (
    select 1 from public.reports
    where created_at > checked_at - interval '1 minute'
    offset 14 limit 1
  ) then
    raise exception 'report_rate_limit' using errcode = 'P0001';
  end if;

  return new;
end;
$$;
revoke all on function public.reject_report_spam() from public, anon, authenticated;
drop trigger if exists reject_report_spam on public.reports;
create trigger reject_report_spam before insert on public.reports
  for each row execute function public.reject_report_spam();

commit;
