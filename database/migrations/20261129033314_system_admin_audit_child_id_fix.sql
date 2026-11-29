create or replace function learning.audit_admin_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_row jsonb;
  new_row jsonb;
  row_data jsonb;
  resource_id uuid;
  child_profile_id uuid;
  changed_fields jsonb;
begin
  old_row := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
  new_row := case when tg_op = 'DELETE' then '{}'::jsonb else to_jsonb(new) end;
  row_data := case when tg_op = 'DELETE' then old_row else new_row end;

  resource_id := coalesce(
    nullif(row_data ->> 'child_profile_id', '')::uuid,
    nullif(row_data ->> 'parent_id', '')::uuid,
    nullif(row_data ->> 'id', '')::uuid,
    nullif(row_data ->> 'device_id', '')::uuid,
    nullif(row_data ->> 'skill_id', '')::uuid
  );
  child_profile_id := coalesce(
    nullif(row_data ->> 'child_profile_id', '')::uuid,
    case when tg_table_name = 'child_profiles' then nullif(row_data ->> 'id', '')::uuid end
  );

  select coalesce(jsonb_agg(n.key order by n.key), '[]'::jsonb)
  into changed_fields
  from jsonb_each(new_row) n
  where n.value is distinct from old_row -> n.key;

  insert into learning.audit_logs(actor_id, action, resource_type, resource_id, metadata)
  values (
    (select auth.uid()),
    'admin_' || lower(tg_op),
    tg_table_schema || '.' || tg_table_name,
    resource_id,
    jsonb_build_object(
      'actorRole', 'system_admin',
      'childProfileId', child_profile_id,
      'changedFields', changed_fields,
      'operation', tg_op
    )
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;
