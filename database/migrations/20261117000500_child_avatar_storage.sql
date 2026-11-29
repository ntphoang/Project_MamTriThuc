insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'child-avatars',
  'child-avatars',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists child_avatars_select_own on storage.objects;
create policy child_avatars_select_own
on storage.objects for select
to authenticated
using (
  bucket_id = 'child-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists child_avatars_insert_own on storage.objects;
create policy child_avatars_insert_own
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'child-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists child_avatars_update_own on storage.objects;
create policy child_avatars_update_own
on storage.objects for update
to authenticated
using (
  bucket_id = 'child-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'child-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists child_avatars_delete_own on storage.objects;
create policy child_avatars_delete_own
on storage.objects for delete
to authenticated
using (
  bucket_id = 'child-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
