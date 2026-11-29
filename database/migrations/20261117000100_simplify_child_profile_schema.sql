-- Chặng 2: tinh gọn schema hồ sơ trẻ.
-- Môi trường kiểm tra trước migration có 0 dòng trong toàn bộ learning schema.

create schema if not exists learning;

-- Các bảng học tập được tạo sớm nhưng chưa có dữ liệu và chưa thuộc Chặng 2.
drop table if exists
  learning.attempts,
  learning.activities,
  learning.audit_events,
  learning.consent_records,
  learning.curriculum_mappings,
  learning.deletion_requests,
  learning.learning_path_skills,
  learning.learning_paths,
  learning.learning_sessions,
  learning.lesson_progress,
  learning.lesson_versions,
  learning.lessons,
  learning.question_choices,
  learning.questions,
  learning.recommendations,
  learning.skill_progress,
  learning.skills,
  learning.subjects
cascade;

drop table if exists learning.child_learning_goals, learning.child_profile_settings, learning.child_profiles cascade;

drop type if exists learning.deletion_status cascade;
create type learning.deletion_status as enum ('active', 'archived', 'pending_deletion', 'deleted');

create table if not exists learning.parent_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role learning.admin_role not null default 'parent',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table learning.parent_profiles enable row level security;

create or replace function learning.prevent_parent_profile_protected_changes()
returns trigger
language plpgsql
as $$
begin
  if new.id <> old.id or new.role <> old.role then
    raise exception 'parent_profile_protected_field';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists parent_profiles_protected_changes on learning.parent_profiles;
create trigger parent_profiles_protected_changes
before update on learning.parent_profiles
for each row execute function learning.prevent_parent_profile_protected_changes();

drop policy if exists parent_profiles_select_own on learning.parent_profiles;
drop policy if exists parent_profiles_insert_own on learning.parent_profiles;
drop policy if exists parent_profiles_update_own on learning.parent_profiles;
create policy parent_profiles_select_own
on learning.parent_profiles for select to authenticated
using ((select auth.uid()) = id);
create policy parent_profiles_insert_own
on learning.parent_profiles for insert to authenticated
with check ((select auth.uid()) = id and role = 'parent');
create policy parent_profiles_update_own
on learning.parent_profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id and role = 'parent');

create table learning.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references learning.parent_profiles(id) on delete cascade,
  display_name text not null,
  avatar_key text,
  photo_asset_id uuid,
  profile_status learning.deletion_status not null default 'active',
  deletion_scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint child_profiles_display_name_length check (char_length(btrim(display_name)) between 1 and 60),
  constraint child_profiles_avatar_source check (
    (avatar_key is not null and photo_asset_id is null)
    or (avatar_key is null and photo_asset_id is not null)
  ),
  constraint child_profiles_deletion_schedule check (
    (profile_status = 'pending_deletion' and deletion_scheduled_at is not null)
    or (profile_status <> 'pending_deletion' and deletion_scheduled_at is null)
  )
);

create index child_profiles_parent_id_idx on learning.child_profiles(parent_id);
create index child_profiles_status_idx on learning.child_profiles(parent_id, profile_status);

create or replace function learning.prevent_child_profile_protected_changes()
returns trigger
language plpgsql
as $$
begin
  if new.parent_id <> old.parent_id then
    raise exception 'child_profile_parent_id_immutable';
  end if;
  if new.profile_status <> old.profile_status and not (
    (old.profile_status = 'active' and new.profile_status in ('archived', 'pending_deletion'))
    or (old.profile_status = 'archived' and new.profile_status in ('active', 'pending_deletion'))
    or (old.profile_status = 'pending_deletion' and new.profile_status = 'active')
  ) then
    raise exception 'invalid_child_profile_status_transition';
  end if;
  if new.profile_status = 'pending_deletion' and new.deletion_scheduled_at is null then
    new.deletion_scheduled_at := now() + interval '7 days';
  elsif new.profile_status <> 'pending_deletion' then
    new.deletion_scheduled_at := null;
  end if;
  new.display_name := btrim(new.display_name);
  new.updated_at := now();
  return new;
end;
$$;

create or replace function learning.enforce_child_profile_limit()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' or new.parent_id <> old.parent_id then
    if (select count(*) from learning.child_profiles c
        where c.parent_id = new.parent_id and c.profile_status <> 'deleted') >= 5 then
      raise exception 'child_profile_limit_reached';
    end if;
  end if;
  return new;
end;
$$;

create trigger child_profiles_protected_changes
before update on learning.child_profiles
for each row execute function learning.prevent_child_profile_protected_changes();
create trigger child_profiles_limit
before insert or update of parent_id on learning.child_profiles
for each row execute function learning.enforce_child_profile_limit();

alter table learning.child_profiles enable row level security;
create policy child_profiles_select_own
on learning.child_profiles for select to authenticated
using ((select auth.uid()) = parent_id);
create policy child_profiles_insert_own
on learning.child_profiles for insert to authenticated
with check ((select auth.uid()) = parent_id);
create policy child_profiles_update_own
on learning.child_profiles for update to authenticated
using ((select auth.uid()) = parent_id)
with check ((select auth.uid()) = parent_id);
create policy child_profiles_delete_own
on learning.child_profiles for delete to authenticated
using ((select auth.uid()) = parent_id);

create table learning.child_profile_settings (
  child_profile_id uuid primary key references learning.child_profiles(id) on delete cascade,
  daily_limit_minutes smallint,
  session_limit_minutes smallint,
  break_minutes smallint,
  sound_enabled boolean not null default true,
  voice_enabled boolean not null default true,
  preferred_learning_times jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint child_settings_daily_limit check (daily_limit_minutes is null or daily_limit_minutes between 5 and 240),
  constraint child_settings_session_limit check (session_limit_minutes is null or session_limit_minutes between 5 and 120),
  constraint child_settings_break check (break_minutes is null or break_minutes between 1 and 60),
  constraint child_settings_session_le_daily check (
    daily_limit_minutes is null or session_limit_minutes is null or session_limit_minutes <= daily_limit_minutes
  )
);

alter table learning.child_profile_settings enable row level security;
create policy child_settings_select_own
on learning.child_profile_settings for select to authenticated
using (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));
create policy child_settings_insert_own
on learning.child_profile_settings for insert to authenticated
with check (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));
create policy child_settings_update_own
on learning.child_profile_settings for update to authenticated
using (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())))
with check (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));
create policy child_settings_delete_own
on learning.child_profile_settings for delete to authenticated
using (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));

create table learning.subjects (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table learning.skills (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references learning.subjects(id) on delete restrict,
  code text not null unique,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table learning.subjects enable row level security;
alter table learning.skills enable row level security;
create policy subjects_read_authenticated
on learning.subjects for select to authenticated using (is_active);
create policy skills_read_authenticated
on learning.skills for select to authenticated using (is_active);

create table learning.child_learning_goals (
  child_profile_id uuid not null references learning.child_profiles(id) on delete cascade,
  skill_id uuid not null references learning.skills(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (child_profile_id, skill_id)
);

alter table learning.child_learning_goals enable row level security;
create policy child_goals_select_own
on learning.child_learning_goals for select to authenticated
using (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));
create policy child_goals_insert_own
on learning.child_learning_goals for insert to authenticated
with check (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));
create policy child_goals_delete_own
on learning.child_learning_goals for delete to authenticated
using (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));

create table learning.consent_records (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references learning.parent_profiles(id) on delete cascade,
  child_profile_id uuid not null references learning.child_profiles(id) on delete cascade,
  purpose text not null,
  policy_version text not null,
  granted_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

alter table learning.consent_records enable row level security;
create policy consent_records_select_own
on learning.consent_records for select to authenticated
using ((select auth.uid()) = parent_id);
create policy consent_records_insert_own
on learning.consent_records for insert to authenticated
with check ((select auth.uid()) = parent_id and exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));
create policy consent_records_update_own
on learning.consent_records for update to authenticated
using ((select auth.uid()) = parent_id)
with check ((select auth.uid()) = parent_id);

create table learning.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references learning.parent_profiles(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id uuid,
  before_data jsonb,
  after_data jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint audit_logs_safe_payload check (
    lower(coalesce(before_data::text, '') || coalesce(after_data::text, '') || metadata::text)
      not similar to '%(password|access_token|refresh_token|service_role|secret|otp)%'
  )
);

alter table learning.audit_logs enable row level security;
revoke all on learning.audit_logs from anon, authenticated;

revoke all on learning.parent_profiles from anon;
revoke all on learning.child_profiles from anon;
revoke all on learning.child_profile_settings from anon;
revoke all on learning.child_learning_goals from anon;
revoke all on learning.subjects from anon;
revoke all on learning.skills from anon;
revoke all on learning.consent_records from anon;

grant select, insert, update on learning.parent_profiles to authenticated;
grant select, insert, update, delete on learning.child_profiles to authenticated;
grant select, insert, update, delete on learning.child_profile_settings to authenticated;
grant select, insert, delete on learning.child_learning_goals to authenticated;
grant select on learning.subjects, learning.skills to authenticated;
grant select, insert, update on learning.consent_records to authenticated;

create or replace function learning.request_child_profile_deletion(child_id uuid)
returns learning.child_profiles
language plpgsql
security invoker
set search_path = learning, public
as $$
declare result learning.child_profiles;
begin
  update learning.child_profiles
  set profile_status = 'pending_deletion', deletion_scheduled_at = now() + interval '7 days'
  where id = child_id and parent_id = (select auth.uid()) and profile_status in ('active', 'archived')
  returning * into result;
  if result.id is null then raise exception 'child_profile_not_found_or_not_owned'; end if;
  return result;
end;
$$;

create or replace function learning.restore_child_profile(child_id uuid)
returns learning.child_profiles
language plpgsql
security invoker
set search_path = learning, public
as $$
declare result learning.child_profiles;
begin
  update learning.child_profiles
  set profile_status = 'active', deletion_scheduled_at = null
  where id = child_id and parent_id = (select auth.uid())
    and profile_status = 'pending_deletion'
    and deletion_scheduled_at > now()
  returning * into result;
  if result.id is null then raise exception 'child_profile_not_found_or_restore_window_expired'; end if;
  return result;
end;
$$;

revoke all on function learning.request_child_profile_deletion(uuid) from public, anon;
revoke all on function learning.restore_child_profile(uuid) from public, anon;
grant execute on function learning.request_child_profile_deletion(uuid), learning.restore_child_profile(uuid) to authenticated;
