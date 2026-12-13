begin;
set local role anon;
do $$
declare
  new_id uuid;
  votes integer;
begin
  insert into public.reports
    (type, category, title, description, neighborhood, lat, lng, status, upvotes)
  values
    ('ariza', 'Yol / Asfalt Çukur', 'Geçici test', 'Otomatik doğrulama', 'Side', 36.7867, 31.4431, 'Alındı', 1)
  returning id into new_id;
  select public.upvote_report(new_id) into votes;
  if votes is distinct from 2 or not exists (
    select 1 from public.reports where id = new_id and upvotes = 2 and status = 'Alındı'
  ) then raise exception 'Test failed'; end if;
  if not has_column_privilege('public.reports','lat','SELECT')
     or not has_column_privilege('public.reports','lng','SELECT')
     or has_column_privilege('public.reports','description','SELECT')
     or has_column_privilege('public.reports','status','UPDATE')
  then raise exception 'Unexpected permissions'; end if;
end $$;
set local role authenticated;
do $$
declare
  test_id uuid;
  test_photo text := 'https://gmfqikqpyaqxjzkghvee.supabase.co/storage/v1/object/public/bildirimler/00000000-0000-0000-0000-000000000000.jpeg';
begin
  perform set_config('request.jwt.claims', '{"app_metadata":{"role":"municipal_admin"}}', true);
  insert into public.reports (type, category, title, description, neighborhood, lat, lng, status, upvotes)
    values ('ariza', 'Test', 'Geçici yönetim testi', 'Test', 'Side', 36.78, 31.44, 'Alındı', 1)
    returning id into test_id;
  perform set_config('request.jwt.claims', '{"app_metadata":{}}', true);
  update public.reports set status = 'Çözüldü' where id = test_id;
  if found then raise exception 'Unexpected update permission'; end if;
  delete from public.reports where id = test_id;
  if found then raise exception 'Unexpected delete permission'; end if;
  perform set_config('request.jwt.claims', '{"app_metadata":{"role":"municipal_admin"}}', true);
  update public.reports set status = 'Çözüldü', resolved_image_url = test_photo where id = test_id;
  if not exists (select from public.reports where id = test_id and status = 'Çözüldü' and resolved_image_url = test_photo)
    then raise exception 'Admin update failed'; end if;
  delete from public.reports where id = test_id;
  if not found then raise exception 'Admin delete failed'; end if;
end $$;
select 'OK' as report_insert_read_vote_update_delete;
rollback;
