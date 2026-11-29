drop policy if exists child_avatars_admin_select on storage.objects;
create policy child_avatars_admin_select on storage.objects
for select to authenticated
using (bucket_id = 'child-avatars' and learning.current_user_is_system_admin());

drop policy if exists child_avatars_admin_insert on storage.objects;
create policy child_avatars_admin_insert on storage.objects
for insert to authenticated
with check (bucket_id = 'child-avatars' and learning.current_user_is_system_admin());

drop policy if exists child_avatars_admin_update on storage.objects;
create policy child_avatars_admin_update on storage.objects
for update to authenticated
using (bucket_id = 'child-avatars' and learning.current_user_is_system_admin())
with check (bucket_id = 'child-avatars' and learning.current_user_is_system_admin());

drop policy if exists child_avatars_admin_delete on storage.objects;
create policy child_avatars_admin_delete on storage.objects
for delete to authenticated
using (bucket_id = 'child-avatars' and learning.current_user_is_system_admin());

create or replace function learning.audit_system_admin_object_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  object_id uuid;
  object_bucket text;
begin
  if tg_op = 'DELETE' then
    object_id := old.id;
    object_bucket := old.bucket_id;
  else
    object_id := new.id;
    object_bucket := new.bucket_id;
  end if;

  insert into learning.audit_logs(actor_id, action, resource_type, resource_id, metadata)
  values (
    (select auth.uid()),
    'admin_storage_' || lower(tg_op),
    'storage.objects',
    object_id,
    jsonb_build_object(
      'actorRole', 'system_admin',
      'bucketId', object_bucket,
      'operation', tg_op
    )
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists system_admin_object_audit on storage.objects;
create trigger system_admin_object_audit
after insert or update or delete on storage.objects
for each row
when (learning.current_user_is_system_admin())
execute function learning.audit_system_admin_object_change();
