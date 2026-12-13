begin;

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

commit;
