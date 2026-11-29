alter table learning.questions add column parent_guide text;

create or replace function learning.get_published_lesson(
  target_child_id uuid, target_lesson_version_id uuid, raw_device_token text default null
) returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare result jsonb;
begin
  if not learning.can_access_child(target_child_id, raw_device_token) then raise exception 'child_access_denied'; end if;
  select jsonb_build_object(
    'lessonId', l.id, 'lessonVersionId', lv.id, 'code', l.code, 'skillCode', s.code,
    'level', l.level, 'estimatedMinutes', l.estimated_minutes, 'title', lv.title,
    'objective', lv.objective,
    'activities', coalesce((select jsonb_agg(jsonb_build_object(
      'id', a.id, 'code', a.code, 'type', a.activity_type, 'position', a.position,
      'instruction', a.instruction, 'questions', coalesce((select jsonb_agg(jsonb_build_object(
        'id', q.id, 'code', q.code, 'prompt', q.prompt, 'parentGuide', q.parent_guide,
        'choices', coalesce((select jsonb_agg(jsonb_build_object('id', qc.id, 'code', qc.code, 'label', qc.label) order by qc.position)
          from learning.question_choices qc where qc.question_id = q.id), '[]'::jsonb)
      ) order by q.position) from learning.questions q where q.activity_id = a.id), '[]'::jsonb)
    ) order by a.position) from learning.activities a where a.lesson_version_id = lv.id), '[]'::jsonb)
  ) into result
  from learning.lesson_versions lv join learning.lessons l on l.id = lv.lesson_id
  join learning.skills s on s.id = l.skill_id
  where lv.id = target_lesson_version_id and lv.status = 'published';
  if result is null then raise exception 'published_lesson_not_found'; end if;
  return result;
end;
$$;

revoke all on function learning.get_published_lesson(uuid, uuid, text) from public;
grant execute on function learning.get_published_lesson(uuid, uuid, text) to anon, authenticated;
