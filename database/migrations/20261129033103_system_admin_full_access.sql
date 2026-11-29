create or replace function learning.current_user_is_system_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null and exists (
    select 1
    from learning.parent_profiles p
    where p.id = (select auth.uid())
      and p.role = 'system_admin'::learning.admin_role
  );
$$;

revoke all on function learning.current_user_is_system_admin() from public, anon;
grant execute on function learning.current_user_is_system_admin() to authenticated;

create or replace function learning.prevent_parent_profile_protected_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id <> old.id then
    raise exception 'parent_profile_protected_field';
  end if;
  if new.role is distinct from old.role
    and not learning.current_user_is_system_admin()
    and current_user not in ('postgres', 'service_role') then
    raise exception 'parent_profile_role_change_denied';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop policy if exists parent_profiles_admin_all on learning.parent_profiles;
create policy parent_profiles_admin_all on learning.parent_profiles
for all to authenticated
using (learning.current_user_is_system_admin())
with check (learning.current_user_is_system_admin());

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
    nullif(row_data ->> 'id', '')::uuid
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

do $$
declare
  target_table text;
  admin_tables text[] := array[
    'parent_profiles', 'child_profiles', 'child_profile_settings', 'subjects', 'skills',
    'child_learning_goals', 'consent_records', 'parent_security_settings', 'child_devices',
    'child_device_links', 'device_link_requests', 'parent_gate_grants', 'child_device_sessions',
    'device_link_attempts', 'curriculum_mappings', 'learning_paths', 'learning_path_skills',
    'lessons', 'lesson_versions', 'media_assets', 'activities', 'questions', 'question_choices',
    'parent_guidance', 'learning_sessions', 'attempts', 'lesson_progress', 'skill_progress',
    'recommendations'
  ];
begin
  foreach target_table in array admin_tables loop
    execute format('drop policy if exists system_admin_all on learning.%I', target_table);
    execute format(
      'create policy system_admin_all on learning.%I for all to authenticated using (learning.current_user_is_system_admin()) with check (learning.current_user_is_system_admin())',
      target_table
    );
    execute format('grant select, insert, update, delete on learning.%I to authenticated', target_table);
    execute format('drop trigger if exists admin_row_audit on learning.%I', target_table);
    execute format(
      'create trigger admin_row_audit after insert or update or delete on learning.%I for each row when (learning.current_user_is_system_admin()) execute function learning.audit_admin_row_change()',
      target_table
    );
  end loop;
end;
$$;

drop policy if exists audit_logs_admin_select on learning.audit_logs;
create policy audit_logs_admin_select on learning.audit_logs
for select to authenticated using (learning.current_user_is_system_admin());
grant select on learning.audit_logs to authenticated;

create or replace function learning.can_access_child(
  target_child_id uuid,
  raw_device_token text default null
)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select learning.current_user_is_system_admin() or exists (
    select 1
    from learning.child_profiles c
    where c.id = target_child_id and c.profile_status = 'active'
      and (
        c.parent_id = (select auth.uid())
        or exists (
          select 1 from learning.child_device_sessions s
          join learning.child_device_links l on l.device_id = s.device_id
          where l.child_profile_id = c.id
            and s.revoked_at is null
            and s.expires_at > now()
            and raw_device_token is not null
            and s.token_hash = encode(extensions.digest(raw_device_token, 'sha256'), 'hex')
        )
      )
  );
$$;

create or replace function learning.audit_lesson_workflow()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare approver_role learning.admin_role;
begin
  if old.status is distinct from new.status and new.status in ('in_review', 'published', 'archived') then
    select p.role into approver_role
    from learning.parent_profiles p
    where p.id = (select auth.uid());
    insert into learning.audit_logs(actor_id, action, resource_type, resource_id, metadata)
    values (
      (select auth.uid()),
      'lesson_' || new.status::text,
      'lesson_version',
      new.id,
      jsonb_build_object(
        'fromStatus', old.status,
        'toStatus', new.status,
        'version', new.version,
        'approverRole', approver_role
      )
    );
  end if;
  return new;
end;
$$;

create or replace function learning.publish_lesson_version(target_lesson_version_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  actor_role learning.admin_role;
  published_version learning.lesson_versions;
begin
  if actor_id is null then
    raise exception 'authentication_required';
  end if;

  select p.role into actor_role
  from learning.parent_profiles p
  where p.id = actor_id;

  if actor_role is null or actor_role not in ('content_reviewer', 'system_admin') then
    raise exception 'lesson_approver_role_required';
  end if;

  update learning.lesson_versions lv
  set status = 'published',
      reviewer_id = actor_id,
      submitted_at = coalesce(lv.submitted_at, now()),
      reviewed_at = now(),
      published_at = now()
  where lv.id = target_lesson_version_id
    and lv.status in ('draft', 'in_review')
  returning lv.* into published_version;

  if published_version.id is null then
    raise exception 'lesson_version_not_publishable';
  end if;

  return jsonb_build_object(
    'lessonVersionId', published_version.id,
    'status', published_version.status,
    'version', published_version.version,
    'approverRole', actor_role
  );
end;
$$;

revoke all on function learning.publish_lesson_version(uuid) from public, anon;
grant execute on function learning.publish_lesson_version(uuid) to authenticated;
