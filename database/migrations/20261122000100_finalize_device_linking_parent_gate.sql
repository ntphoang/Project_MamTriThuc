-- Chặng 2: complete Parent Gate and one-time device linking.
-- PINs, link codes and device tokens are never persisted in plaintext.

alter table learning.parent_security_settings
  add column if not exists failed_attempts smallint not null default 0,
  add column if not exists locked_until timestamptz;

alter table learning.device_link_requests
  alter column device_id drop not null,
  add column if not exists child_profile_id uuid references learning.child_profiles(id) on delete cascade,
  add column if not exists method text not null default 'code'
    check (method in ('code', 'qr'));

create table if not exists learning.parent_gate_grants (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references learning.parent_profiles(id) on delete cascade,
  token_hash text not null unique,
  action text not null check (action in ('link_device', 'unlink_device', 'delete_child', 'change_pin', 'open_parent_area', 'exit_child_mode')),
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists learning.child_device_sessions (
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null references learning.child_devices(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);

create table if not exists learning.device_link_attempts (
  device_key text primary key,
  window_started_at timestamptz not null default now(),
  attempt_count smallint not null default 0
);

create unique index if not exists device_link_requests_active_code_idx
  on learning.device_link_requests(code_hash)
  where used_at is null;
create index if not exists parent_gate_grants_lookup_idx
  on learning.parent_gate_grants(parent_id, token_hash, action, expires_at)
  where used_at is null;
create index if not exists child_device_sessions_lookup_idx
  on learning.child_device_sessions(token_hash, expires_at)
  where revoked_at is null;
create index if not exists child_device_links_parent_idx
  on learning.child_device_links(linked_by_parent_id, device_id);

alter table learning.parent_gate_grants enable row level security;
alter table learning.child_device_sessions enable row level security;
alter table learning.device_link_attempts enable row level security;

revoke all on learning.parent_security_settings,
  learning.parent_gate_grants,
  learning.child_device_sessions,
  learning.device_link_attempts,
  learning.device_link_requests,
  learning.child_devices,
  learning.child_device_links from anon, authenticated;

drop policy if exists parent_security_own on learning.parent_security_settings;
drop policy if exists child_devices_linked_read on learning.child_devices;
drop policy if exists child_device_links_own on learning.child_device_links;
drop policy if exists device_link_requests_own on learning.device_link_requests;

create or replace function learning.parent_pin_status()
returns table(has_pin boolean, locked_until timestamptz)
language sql
security definer
set search_path = ''
stable
as $$
  select true, s.locked_until
  from learning.parent_security_settings s
  where s.parent_id = (select auth.uid())
  union all
  select false, null::timestamptz
  where (select auth.uid()) is not null
    and not exists (
      select 1 from learning.parent_security_settings s
      where s.parent_id = (select auth.uid())
    )
  limit 1;
$$;

create or replace function learning.set_parent_pin(new_pin text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_parent_id uuid := (select auth.uid());
begin
  if current_parent_id is null then
    raise exception 'authentication_required';
  end if;
  if new_pin !~ '^[0-9]{6}$' then
    raise exception 'pin_must_have_six_digits';
  end if;
  if exists (
    select 1 from learning.parent_security_settings
    where parent_id = current_parent_id
  ) then
    raise exception 'pin_already_configured';
  end if;

  insert into learning.parent_security_settings(parent_id, pin_hash)
  values (current_parent_id, extensions.crypt(new_pin, extensions.gen_salt('bf', 10)));
  return true;
end;
$$;

create or replace function learning.verify_parent_pin(pin text, requested_action text)
returns table(grant_token text, expires_at timestamptz, locked_until timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_parent_id uuid := (select auth.uid());
  settings learning.parent_security_settings%rowtype;
  raw_token text;
  grant_expiry timestamptz := now() + interval '5 minutes';
begin
  if current_parent_id is null then raise exception 'authentication_required'; end if;
  if requested_action not in ('link_device', 'unlink_device', 'delete_child', 'change_pin', 'open_parent_area', 'exit_child_mode') then
    raise exception 'invalid_parent_gate_action';
  end if;

  select * into settings
  from learning.parent_security_settings
  where parent_id = current_parent_id
  for update;
  if settings.parent_id is null then raise exception 'pin_not_configured'; end if;
  if settings.locked_until is not null and settings.locked_until > now() then
    return query select null::text, null::timestamptz, settings.locked_until;
    return;
  end if;

  if extensions.crypt(pin, settings.pin_hash) <> settings.pin_hash then
    update learning.parent_security_settings
    set failed_attempts = case when failed_attempts >= 4 then 0 else failed_attempts + 1 end,
        locked_until = case when failed_attempts >= 4 then now() + interval '5 minutes' else null end,
        updated_at = now()
    where parent_id = current_parent_id
    returning parent_security_settings.locked_until into settings.locked_until;
    if settings.locked_until is not null then
      return query select null::text, null::timestamptz, settings.locked_until;
      return;
    end if;
    raise exception 'invalid_parent_pin';
  end if;

  update learning.parent_security_settings
  set failed_attempts = 0, locked_until = null, updated_at = now()
  where parent_id = current_parent_id;

  raw_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into learning.parent_gate_grants(parent_id, token_hash, action, expires_at)
  values (current_parent_id, encode(extensions.digest(raw_token, 'sha256'), 'hex'), requested_action, grant_expiry);
  return query select raw_token, grant_expiry, null::timestamptz;
end;
$$;

create or replace function learning.consume_parent_gate_grant(raw_token text, requested_action text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  grant_id uuid;
begin
  update learning.parent_gate_grants
  set used_at = now()
  where parent_id = (select auth.uid())
    and token_hash = encode(extensions.digest(raw_token, 'sha256'), 'hex')
    and action = requested_action
    and used_at is null
    and expires_at > now()
  returning id into grant_id;
  return grant_id is not null;
end;
$$;

create or replace function learning.create_device_link_request(
  child_id uuid,
  raw_code text,
  link_method text,
  gate_token text
)
returns table(request_id uuid, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_parent_id uuid := (select auth.uid());
  new_request_id uuid;
  request_expiry timestamptz := now() + interval '10 minutes';
begin
  if current_parent_id is null then raise exception 'authentication_required'; end if;
  if raw_code !~ '^[0-9]{6}$' then raise exception 'invalid_link_code'; end if;
  if link_method not in ('code', 'qr') then raise exception 'invalid_link_method'; end if;
  if not learning.consume_parent_gate_grant(gate_token, 'link_device') then
    raise exception 'parent_gate_required';
  end if;
  if not exists (
    select 1 from learning.child_profiles c
    where c.id = child_id and c.parent_id = current_parent_id and c.profile_status = 'active'
  ) then raise exception 'child_profile_not_found_or_not_owned'; end if;

  delete from learning.device_link_requests
  where parent_id = current_parent_id and (used_at is not null or expires_at <= now());

  insert into learning.device_link_requests(parent_id, child_profile_id, code_hash, method, expires_at)
  values (current_parent_id, child_id, encode(extensions.digest(raw_code, 'sha256'), 'hex'), link_method, request_expiry)
  returning id into new_request_id;
  return query select new_request_id, request_expiry;
end;
$$;

create or replace function learning.claim_device_link(
  raw_code text,
  supplied_device_key text,
  supplied_device_name text,
  raw_session_token text
)
returns table(device_id uuid, child_profile_id uuid, display_name text, avatar_key text, photo_asset_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  link_request learning.device_link_requests%rowtype;
  claimed_device_id uuid;
  attempts learning.device_link_attempts%rowtype;
begin
  if raw_code !~ '^[0-9]{6}$' or length(supplied_device_key) < 24 or length(raw_session_token) < 48 then
    raise exception 'invalid_device_link_input';
  end if;

  insert into learning.device_link_attempts(device_key, window_started_at, attempt_count)
  values (supplied_device_key, now(), 1)
  on conflict (device_key) do update
  set window_started_at = case when learning.device_link_attempts.window_started_at < now() - interval '10 minutes' then now() else learning.device_link_attempts.window_started_at end,
      attempt_count = case when learning.device_link_attempts.window_started_at < now() - interval '10 minutes' then 1 else learning.device_link_attempts.attempt_count + 1 end
  returning * into attempts;
  if attempts.attempt_count > 10 then raise exception 'device_link_temporarily_locked'; end if;

  select * into link_request
  from learning.device_link_requests
  where code_hash = encode(extensions.digest(raw_code, 'sha256'), 'hex')
    and used_at is null and expires_at > now()
  for update skip locked;
  if link_request.id is null then raise exception 'link_code_invalid_or_expired'; end if;

  insert into learning.child_devices(device_key, device_name, last_seen_at)
  values (supplied_device_key, nullif(btrim(supplied_device_name), ''), now())
  on conflict (device_key) do update
  set device_name = coalesce(excluded.device_name, learning.child_devices.device_name), last_seen_at = now()
  returning id into claimed_device_id;

  insert into learning.child_device_links(device_id, child_profile_id, linked_by_parent_id)
  values (claimed_device_id, link_request.child_profile_id, link_request.parent_id)
  on conflict (device_id, child_profile_id) do nothing;

  update learning.child_device_sessions set revoked_at = now()
  where device_id = claimed_device_id and revoked_at is null;
  insert into learning.child_device_sessions(device_id, token_hash, expires_at, last_seen_at)
  values (claimed_device_id, encode(extensions.digest(raw_session_token, 'sha256'), 'hex'), now() + interval '180 days', now());
  update learning.device_link_requests set used_at = now(), device_id = claimed_device_id where id = link_request.id;
  delete from learning.device_link_attempts where device_key = supplied_device_key;

  return query
  select claimed_device_id, c.id, c.display_name, c.avatar_key, c.photo_asset_id
  from learning.child_profiles c where c.id = link_request.child_profile_id;
end;
$$;

create or replace function learning.list_child_device_profiles(raw_session_token text)
returns table(child_profile_id uuid, display_name text, avatar_key text, photo_asset_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  active_device_id uuid;
begin
  select s.device_id into active_device_id
  from learning.child_device_sessions s
  where s.token_hash = encode(extensions.digest(raw_session_token, 'sha256'), 'hex')
    and s.revoked_at is null and s.expires_at > now();
  if active_device_id is null then raise exception 'device_session_invalid_or_expired'; end if;
  update learning.child_device_sessions set last_seen_at = now() where device_id = active_device_id and revoked_at is null;
  update learning.child_devices set last_seen_at = now() where id = active_device_id;
  return query
  select c.id, c.display_name, c.avatar_key, c.photo_asset_id
  from learning.child_device_links l
  join learning.child_profiles c on c.id = l.child_profile_id
  where l.device_id = active_device_id and c.profile_status = 'active'
  order by l.linked_at;
end;
$$;

create or replace function learning.list_parent_devices()
returns table(device_id uuid, device_name text, last_seen_at timestamptz, linked_profiles jsonb)
language sql
security definer
set search_path = ''
stable
as $$
  select d.id, d.device_name, d.last_seen_at,
    jsonb_agg(jsonb_build_object('childProfileId', c.id, 'displayName', c.display_name) order by l.linked_at)
  from learning.child_devices d
  join learning.child_device_links l on l.device_id = d.id
  join learning.child_profiles c on c.id = l.child_profile_id
  where l.linked_by_parent_id = (select auth.uid())
  group by d.id, d.device_name, d.last_seen_at
  order by d.created_at desc;
$$;

create or replace function learning.unlink_parent_device(target_device_id uuid, gate_token text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not learning.consume_parent_gate_grant(gate_token, 'unlink_device') then raise exception 'parent_gate_required'; end if;
  delete from learning.child_device_links
  where device_id = target_device_id and linked_by_parent_id = (select auth.uid());
  if not found then raise exception 'device_not_found_or_not_owned'; end if;
  if not exists (select 1 from learning.child_device_links where device_id = target_device_id) then
    delete from learning.child_devices where id = target_device_id;
  end if;
  return true;
end;
$$;

create or replace function learning.unlink_parent_device_profile(target_device_id uuid, child_id uuid, gate_token text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not learning.consume_parent_gate_grant(gate_token, 'unlink_device') then raise exception 'parent_gate_required'; end if;
  delete from learning.child_device_links
  where device_id = target_device_id and child_profile_id = child_id
    and linked_by_parent_id = (select auth.uid());
  if not found then raise exception 'device_profile_link_not_found'; end if;
  if not exists (select 1 from learning.child_device_links where device_id = target_device_id) then
    delete from learning.child_devices where id = target_device_id;
  end if;
  return true;
end;
$$;

create or replace function learning.delete_child_profile_with_gate(child_id uuid, gate_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_child_id uuid;
begin
  if not learning.consume_parent_gate_grant(gate_token, 'delete_child') then raise exception 'parent_gate_required'; end if;
  delete from learning.child_profiles
  where id = child_id and parent_id = (select auth.uid())
  returning id into deleted_child_id;
  if deleted_child_id is null then raise exception 'child_profile_not_found_or_not_owned'; end if;
  insert into learning.audit_logs(actor_id, action, resource_type, resource_id, metadata)
  values ((select auth.uid()), 'child_profile_deleted', 'child_profile', null, jsonb_build_object('deletedChildIdHash', encode(extensions.digest(deleted_child_id::text, 'sha256'), 'hex')));
  return deleted_child_id;
end;
$$;

revoke all on function learning.delete_child_profile_immediately(uuid) from authenticated;

revoke all on function learning.parent_pin_status(), learning.set_parent_pin(text),
  learning.verify_parent_pin(text, text), learning.consume_parent_gate_grant(text, text),
  learning.create_device_link_request(uuid, text, text, text),
  learning.claim_device_link(text, text, text, text), learning.list_child_device_profiles(text),
  learning.list_parent_devices(), learning.unlink_parent_device(uuid, text),
  learning.unlink_parent_device_profile(uuid, uuid, text),
  learning.delete_child_profile_with_gate(uuid, text) from public, anon, authenticated;

grant execute on function learning.parent_pin_status(), learning.set_parent_pin(text),
  learning.verify_parent_pin(text, text),
  learning.create_device_link_request(uuid, text, text, text), learning.list_parent_devices(),
  learning.unlink_parent_device(uuid, text), learning.unlink_parent_device_profile(uuid, uuid, text),
  learning.delete_child_profile_with_gate(uuid, text) to authenticated;
grant execute on function learning.claim_device_link(text, text, text, text),
  learning.list_child_device_profiles(text) to anon, authenticated;
