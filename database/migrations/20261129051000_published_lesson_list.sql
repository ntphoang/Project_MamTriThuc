create or replace function learning.get_child_published_lessons(
  target_child_id uuid,
  raw_device_token text default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  result jsonb;
begin
  if not learning.can_access_child(target_child_id, raw_device_token) then
    raise exception 'child_access_denied';
  end if;

  select jsonb_build_object(
    'lessons', coalesce(jsonb_agg(jsonb_build_object(
      'lessonId', l.id,
      'lessonVersionId', lv.id,
      'code', l.code,
      'skillCode', s.code,
      'level', l.level,
      'estimatedMinutes', l.estimated_minutes,
      'title', lv.title,
      'objective', lv.objective
    ) order by s.position, l.level, l.code), '[]'::jsonb)
  ) into result
  from learning.lessons l
  join learning.skills s on s.id = l.skill_id
  join lateral (
    select v.id, v.title, v.objective
    from learning.lesson_versions v
    where v.lesson_id = l.id and v.status = 'published'
    order by v.version desc
    limit 1
  ) lv on true;

  return result;
end;
$$;

revoke all on function learning.get_child_published_lessons(uuid, text)
  from public, anon, authenticated;
grant execute on function learning.get_child_published_lessons(uuid, text)
  to anon, authenticated;
