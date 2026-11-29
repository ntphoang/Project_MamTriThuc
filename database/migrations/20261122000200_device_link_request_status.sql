create or replace function learning.device_link_request_status(target_request_id uuid)
returns table(status text, expires_at timestamptz)
language sql
security definer
set search_path = ''
stable
as $$
  select
    case
      when r.used_at is not null then 'linked'
      when r.expires_at <= now() then 'expired'
      else 'waiting'
    end,
    r.expires_at
  from learning.device_link_requests r
  where r.id = target_request_id
    and r.parent_id = (select auth.uid());
$$;

revoke all on function learning.device_link_request_status(uuid) from public, anon, authenticated;
grant execute on function learning.device_link_request_status(uuid) to authenticated;
