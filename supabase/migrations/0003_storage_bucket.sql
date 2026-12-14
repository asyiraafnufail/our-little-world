-- 0003_storage_bucket.sql
-- Private storage bucket and couple-scoped policies for memory photos

insert into storage.buckets (id, name, public)
values ('memory-photos', 'memory-photos', false)
on conflict (id) do nothing;

create policy "memory_photos_select_couple"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'memory-photos'
    and (storage.foldername(name))[1] = public.get_my_couple_id()::text
  );

create policy "memory_photos_insert_couple"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'memory-photos'
    and (storage.foldername(name))[1] = public.get_my_couple_id()::text
  );

create policy "memory_photos_update_couple"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'memory-photos'
    and (storage.foldername(name))[1] = public.get_my_couple_id()::text
  )
  with check (
    bucket_id = 'memory-photos'
    and (storage.foldername(name))[1] = public.get_my_couple_id()::text
  );

create policy "memory_photos_delete_couple"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'memory-photos'
    and (storage.foldername(name))[1] = public.get_my_couple_id()::text
  );
