begin;

create or replace function public.seed_mayor_polls()
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(48179, 20261213);
  if not exists (select 1 from public.polls) then
    insert into public.polls (question, option_a, option_b, votes_a, votes_b)
    values
      ('Türkbeleni Kent Ormanı yeni yürüyüş ve bisiklet yolu akşam aydınlatması nasıl olsun?',
       'Gün batımından 23.00’e kadar sürekli', 'Hareket sensörlü, düşük seviyeli', 0, 0),
      ('Hafta sonu Side - Merkez ücretsiz ring sefer sıklığı ne olmalı?',
       'Gün boyu 30 dakikada bir', 'Yoğun saatlerde 15, diğer saatlerde 60 dakikada bir', 0, 0);
  end if;
end;
$$;

create or replace function public.vote_mayor_poll(poll_id text, choice text)
returns table (votes_a integer, votes_b integer)
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if choice is null or choice not in ('a', 'b') then
    raise exception 'Invalid choice' using errcode = '22023';
  end if;

  return query
  update public.polls p
    set votes_a = coalesce(p.votes_a, 0) + case when choice = 'a' then 1 else 0 end,
        votes_b = coalesce(p.votes_b, 0) + case when choice = 'b' then 1 else 0 end
    where p.id::text = poll_id
    returning p.votes_a::integer, p.votes_b::integer;
end;
$$;

revoke execute on function public.seed_mayor_polls(), public.vote_mayor_poll(text, text) from public;
grant execute on function public.seed_mayor_polls(), public.vote_mayor_poll(text, text) to anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'polls'
  ) then
    alter publication supabase_realtime add table public.polls;
  end if;
end;
$$;
commit;
