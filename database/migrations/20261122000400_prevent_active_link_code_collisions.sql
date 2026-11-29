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

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(raw_code));
  if exists (
    select 1 from learning.device_link_requests r
    where r.code_hash = encode(extensions.digest(raw_code, 'sha256'), 'hex')
      and r.used_at is null
      and r.expires_at > now()
  ) then
    raise exception 'link_code_collision';
  end if;

  insert into learning.device_link_requests(parent_id, child_profile_id, code_hash, method, expires_at)
  values (current_parent_id, child_id, encode(extensions.digest(raw_code, 'sha256'), 'hex'), link_method, request_expiry)
  returning id into new_request_id;
  return query select new_request_id, request_expiry;
end;
$$;

revoke all on function learning.create_device_link_request(uuid, text, text, text)
  from public, anon, authenticated;
grant execute on function learning.create_device_link_request(uuid, text, text, text)
  to authenticated;
