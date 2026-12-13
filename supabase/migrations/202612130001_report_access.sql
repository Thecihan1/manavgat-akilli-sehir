begin;

alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;
grant select (id, type, category, title, neighborhood, lat, lng, image_url, resolved_image_url, status, upvotes, created_at)
  on public.reports to anon, authenticated;
grant select (description), update (status, resolved_image_url), delete on public.reports to authenticated;
grant insert (type, category, title, description, neighborhood, lat, lng, image_url, status, upvotes)
  on public.reports to anon, authenticated;

create policy "read_report_cards" on public.reports
  for select to anon using (true);

create policy "municipal_admin" on public.reports
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'municipal_admin')
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'role') = 'municipal_admin'
    and status in ('Alındı', 'İnceleniyor', 'Saha Ekibinde', 'Çözüldü')
    and (resolved_image_url is null or resolved_image_url ~ '^https://gmfqikqpyaqxjzkghvee[.]supabase[.]co/storage/v1/object/public/bildirimler/[0-9a-f-]{36}[.][a-zA-Z0-9]+$')
  );

create policy "submit_citizen_reports" on public.reports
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

create or replace function public.upvote_report(report_id uuid)
returns integer
language sql volatile security definer
set search_path = ''
as $$
  update public.reports
     set upvotes = coalesce(upvotes, 0) + 1
   where id = report_id
   returning upvotes;
$$;
revoke execute on function public.upvote_report(uuid) from public;
grant execute on function public.upvote_report(uuid) to anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'reports'
  ) then
    alter publication supabase_realtime add table public.reports (id, status, upvotes, resolved_image_url);
  end if;
end $$;

commit;
