-- Mevcut demo projesinde uygulanan değişiklikler. Tablo izinlerini değiştirmez.
begin;
do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'reports'
  ) then
    alter publication supabase_realtime add table public.reports (id, status, upvotes, resolved_image_url);
  end if;
end $$;

create or replace function public.upvote_report(report_id uuid) returns integer
language sql volatile security invoker set search_path = '' as $$
  update public.reports set upvotes = coalesce(upvotes,0) + 1
  where id = report_id returning upvotes;
$$;
commit;
