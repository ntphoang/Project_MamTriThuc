create table if not exists learning.parent_security_settings (
  parent_id uuid primary key references learning.parent_profiles(id) on delete cascade,
  pin_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists learning.child_devices (
  id uuid primary key default gen_random_uuid(),
  device_key text not null unique,
  device_name text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);

create table if not exists learning.child_device_links (
  device_id uuid not null references learning.child_devices(id) on delete cascade,
  child_profile_id uuid not null references learning.child_profiles(id) on delete cascade,
  linked_by_parent_id uuid not null references learning.parent_profiles(id) on delete cascade,
  linked_at timestamptz not null default now(),
  primary key (device_id, child_profile_id)
);

create table if not exists learning.device_link_requests (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references learning.parent_profiles(id) on delete cascade,
  device_id uuid not null references learning.child_devices(id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

alter table learning.parent_security_settings enable row level security;
alter table learning.child_devices enable row level security;
alter table learning.child_device_links enable row level security;
alter table learning.device_link_requests enable row level security;

create policy parent_security_own on learning.parent_security_settings
for all to authenticated using ((select auth.uid()) = parent_id)
with check ((select auth.uid()) = parent_id);

create policy child_devices_linked_read on learning.child_devices
for select to authenticated using (exists (
  select 1 from learning.child_device_links l
  join learning.child_profiles c on c.id = l.child_profile_id
  where l.device_id = id and c.parent_id = (select auth.uid())
));

create policy child_device_links_own on learning.child_device_links
for all to authenticated using (linked_by_parent_id = (select auth.uid()))
with check (linked_by_parent_id = (select auth.uid()));

create policy device_link_requests_own on learning.device_link_requests
for all to authenticated using (parent_id = (select auth.uid()))
with check (parent_id = (select auth.uid()));

revoke all on learning.parent_security_settings, learning.child_devices,
  learning.child_device_links, learning.device_link_requests from anon;
grant select, insert, update, delete on learning.parent_security_settings,
  learning.child_devices, learning.child_device_links, learning.device_link_requests to authenticated;

create or replace function learning.delete_child_profile_immediately(child_id uuid)
returns learning.child_profiles
language plpgsql
security invoker
set search_path = learning, public
as $$
declare deleted_profile learning.child_profiles;
begin
  delete from learning.child_profiles
  where id = child_id and parent_id = (select auth.uid())
  returning * into deleted_profile;
  if deleted_profile.id is null then raise exception 'child_profile_not_found_or_not_owned'; end if;
  return deleted_profile;
end;
$$;

revoke all on function learning.delete_child_profile_immediately(uuid) from public, anon;
grant execute on function learning.delete_child_profile_immediately(uuid) to authenticated;
