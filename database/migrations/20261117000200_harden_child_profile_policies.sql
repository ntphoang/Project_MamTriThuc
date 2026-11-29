-- Hardening after schema verification: explicit audit deny policy and stable function paths.

alter function learning.prevent_parent_profile_protected_changes()
set search_path = learning, public;
alter function learning.prevent_child_profile_protected_changes()
set search_path = learning, public;
alter function learning.enforce_child_profile_limit()
set search_path = learning, public;

create policy audit_logs_no_client_access
on learning.audit_logs for all to anon, authenticated
using (false)
with check (false);

create or replace function learning.purge_expired_child_profiles()
returns integer
language plpgsql
security definer
set search_path = learning, public
as $$
declare deleted_count integer;
begin
  delete from learning.child_profiles
  where profile_status = 'pending_deletion'
    and deletion_scheduled_at <= now();
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function learning.purge_expired_child_profiles() from public, anon, authenticated;
