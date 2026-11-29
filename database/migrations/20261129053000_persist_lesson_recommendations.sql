create or replace function learning.get_child_recommendation(
  target_child_id uuid,
  raw_device_token text default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  result jsonb;
  selected_version_id uuid;
  selected_session_id uuid;
  selected_reason text;
begin
  if not learning.can_access_child(target_child_id, raw_device_token) then
    raise exception 'child_access_denied';
  end if;

  perform pg_advisory_xact_lock(hashtext('recommendation:' || target_child_id::text));

  select lv.id,
    active_session.id,
    case
      when active_session.id is not null then 'continue_session'
      when sp.stage = 'reinforcing' then 'needs_reinforcement'
      when sp.stage = 'ready_to_advance' then 'ready_to_advance'
      else 'not_started'
    end,
    jsonb_build_object(
      'lesson', jsonb_build_object(
        'lessonId', l.id,
        'lessonVersionId', lv.id,
        'code', l.code,
        'skillCode', s.code,
        'level', l.level,
        'estimatedMinutes', l.estimated_minutes,
        'title', lv.title,
        'objective', lv.objective
      ),
      'reasonCode', case
        when active_session.id is not null then 'continue_session'
        when sp.stage = 'reinforcing' then 'needs_reinforcement'
        when sp.stage = 'ready_to_advance' then 'ready_to_advance'
        else 'not_started'
      end,
      'sessionId', active_session.id
    )
  into selected_version_id, selected_session_id, selected_reason, result
  from learning.lesson_versions lv
  join learning.lessons l on l.id = lv.lesson_id
  join learning.skills s on s.id = l.skill_id
  left join learning.skill_progress sp
    on sp.child_profile_id = target_child_id and sp.skill_id = l.skill_id
  left join learning.learning_sessions active_session
    on active_session.child_profile_id = target_child_id
    and active_session.lesson_version_id = lv.id
    and active_session.status = 'active'
  where lv.status = 'published'
  order by
    (active_session.id is not null) desc,
    case sp.stage when 'reinforcing' then 0 when 'ready_to_advance' then 1
      when 'practicing' then 2 else 3 end,
    s.position,
    l.level,
    l.code
  limit 1;

  if result is null then raise exception 'recommendation_not_found'; end if;

  update learning.recommendations
  set consumed_at = now()
  where child_profile_id = target_child_id
    and consumed_at is null
    and (lesson_version_id <> selected_version_id or reason_code <> selected_reason);

  insert into learning.recommendations(
    child_profile_id, lesson_version_id, reason_code, priority, expires_at
  )
  select target_child_id, selected_version_id, selected_reason, 1, now() + interval '7 days'
  where not exists (
    select 1 from learning.recommendations r
    where r.child_profile_id = target_child_id
      and r.lesson_version_id = selected_version_id
      and r.reason_code = selected_reason
      and r.consumed_at is null
      and (r.expires_at is null or r.expires_at > now())
  );

  return result;
end;
$$;
