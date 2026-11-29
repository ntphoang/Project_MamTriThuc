create or replace function learning.change_parent_pin(new_pin text, gate_token text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_parent_id uuid := (select auth.uid());
begin
  if current_parent_id is null then raise exception 'authentication_required'; end if;
  if new_pin !~ '^[0-9]{6}$' then raise exception 'pin_must_have_six_digits'; end if;
  if not learning.consume_parent_gate_grant(gate_token, 'change_pin') then
    raise exception 'parent_gate_required';
  end if;

  update learning.parent_security_settings
  set pin_hash = extensions.crypt(new_pin, extensions.gen_salt('bf', 12)),
      failed_attempts = 0,
      locked_until = null,
      updated_at = now()
  where parent_id = current_parent_id;

  if not found then raise exception 'pin_not_configured'; end if;
end;
$$;

revoke all on function learning.change_parent_pin(text, text)
  from public, anon, authenticated;
grant execute on function learning.change_parent_pin(text, text)
  to authenticated;
