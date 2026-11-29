-- Keep trusted database operations from creating a workflow audit event with a null actor.
-- The one-time owner control-plane import records the verified system_admin explicitly.
create or replace function learning.audit_lesson_workflow()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  approver_role learning.admin_role;
begin
  if actor_id is null then
    return new;
  end if;

  if old.status is distinct from new.status and new.status in ('in_review', 'published', 'archived') then
    select p.role into approver_role
    from learning.parent_profiles p
    where p.id = actor_id;

    insert into learning.audit_logs(actor_id, action, resource_type, resource_id, metadata)
    values (
      actor_id,
      'lesson_' || new.status::text,
      'lesson_version',
      new.id,
      jsonb_build_object(
        'fromStatus', old.status,
        'toStatus', new.status,
        'version', new.version,
        'approverRole', approver_role
      )
    );
  end if;
  return new;
end;
$$;

create schema if not exists learning_private authorization postgres;
revoke all on schema learning_private from public, anon, authenticated, service_role;

create or replace function learning_private.import_and_publish_content(
  content_bundle jsonb,
  verified_admin_id uuid
) returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  subject_row_id uuid;
  skill_row_id uuid;
  path_row_id uuid;
  lesson_row_id uuid;
  version_row_id uuid;
  version_status learning.content_status;
  lesson_item jsonb;
  activity_item jsonb;
  question_item jsonb;
  choice_item jsonb;
  path_item jsonb;
  skill_item jsonb;
  result_items jsonb := '[]'::jsonb;
  activity_position integer;
  question_position integer;
  choice_position integer;
  skill_position integer;
  level_value learning.lesson_level;
  used_skill_code text;
begin
  if content_bundle is null
     or jsonb_typeof(content_bundle->'lessons') <> 'array'
     or jsonb_array_length(content_bundle->'lessons') <> 9
     or jsonb_typeof(content_bundle->'paths') <> 'array'
     or jsonb_typeof(content_bundle->'skills'->'skills') <> 'array' then
    raise exception 'invalid_content_bundle';
  end if;

  if not exists (
    select 1 from learning.parent_profiles p
    where p.id = verified_admin_id and p.role = 'system_admin'
  ) then
    raise exception 'verified_system_admin_required';
  end if;

  if exists (
    select 1 from jsonb_array_elements(content_bundle->'lessons') l
    where l->>'status' <> 'draft'
       or nullif(l#>>'{metadata,reviewer}', '') is not null
  ) then
    raise exception 'source_lessons_must_be_unreviewed_draft';
  end if;

  perform pg_advisory_xact_lock(hashtext('learning-content-control-plane-publish'));

  insert into learning.subjects(code, name, locale, is_active, description)
  values (
    content_bundle#>>'{subject,code}', content_bundle#>>'{subject,name}',
    coalesce(content_bundle#>>'{subject,locale}', 'vi-VN'), true,
    content_bundle#>>'{subject,description}'
  )
  on conflict (code) do update set
    name = excluded.name, locale = excluded.locale,
    description = excluded.description, is_active = true
  returning id into subject_row_id;

  for used_skill_code in
    select distinct code from (
      select l->>'skillCode' as code
      from jsonb_array_elements(content_bundle->'lessons') l
      union all
      select s.value from jsonb_array_elements(content_bundle->'paths') p
      cross join lateral jsonb_array_elements_text(p->'skillCodes') s(value)
    ) codes
  loop
    select s into skill_item
    from jsonb_array_elements(content_bundle#>'{skills,skills}') s
    where s->>'code' = used_skill_code;
    if skill_item is null then raise exception 'source_skill_missing:%', used_skill_code; end if;
    insert into learning.skills(subject_id, code, name, description, position, is_active)
    values (subject_row_id, used_skill_code, skill_item->>'title', skill_item->>'description',
      (skill_item->>'position')::smallint, true)
    on conflict (code) do update set
      subject_id = excluded.subject_id, name = excluded.name,
      description = excluded.description, position = excluded.position, is_active = true
    returning id into skill_row_id;
  end loop;

  for path_item in select value from jsonb_array_elements(content_bundle->'paths')
  loop
    insert into learning.learning_paths(subject_id, code, locale, title, description, is_active)
    values (subject_row_id, path_item->>'code', path_item->>'locale', path_item->>'title',
      path_item->>'description', true)
    on conflict (code) do update set
      subject_id = excluded.subject_id, locale = excluded.locale,
      title = excluded.title, description = excluded.description, is_active = true
    returning id into path_row_id;

    skill_position := 0;
    for used_skill_code in select value from jsonb_array_elements_text(path_item->'skillCodes')
    loop
      skill_position := skill_position + 1;
      select id into skill_row_id from learning.skills where code = used_skill_code;
      insert into learning.learning_path_skills(learning_path_id, skill_id, position)
      values (path_row_id, skill_row_id, skill_position)
      on conflict (learning_path_id, skill_id) do update set position = excluded.position;
    end loop;
  end loop;

  for lesson_item in select value from jsonb_array_elements(content_bundle->'lessons')
  loop
    select id into skill_row_id from learning.skills where code = lesson_item->>'skillCode';
    level_value := case lesson_item->>'level'
      when 'consolidate' then 'reinforcement'::learning.lesson_level
      else (lesson_item->>'level')::learning.lesson_level end;

    insert into learning.lessons(skill_id, code, locale, level, estimated_minutes)
    values (skill_row_id, lesson_item->>'code', lesson_item->>'locale', level_value,
      (lesson_item->>'estimatedMinutes')::smallint)
    on conflict (code) do update set
      skill_id = excluded.skill_id, locale = excluded.locale,
      level = excluded.level, estimated_minutes = excluded.estimated_minutes
    returning id into lesson_row_id;

    insert into learning.lesson_versions(lesson_id, version, status, title, objective,
      prerequisites, author_name)
    values (lesson_row_id, (lesson_item#>>'{metadata,version}')::integer, 'draft',
      lesson_item->>'title', lesson_item->>'objective',
      coalesce(lesson_item->'prerequisites', '[]'::jsonb),
      coalesce(lesson_item#>>'{metadata,author}', 'Mầm Tri Thức'))
    on conflict (lesson_id, version) do nothing;

    select id, status into version_row_id, version_status
    from learning.lesson_versions
    where lesson_id = lesson_row_id
      and version = (lesson_item#>>'{metadata,version}')::integer
    for update;

    if version_status = 'archived' then
      raise exception 'content_version_archived:%', lesson_item->>'code';
    end if;

    if version_status <> 'published' then
      if version_status <> 'draft' then
        raise exception 'content_version_not_draft:%', lesson_item->>'code';
      end if;
      activity_position := 0;
      for activity_item in select value from jsonb_array_elements(lesson_item->'activities')
      loop
        activity_position := activity_position + 1;
        insert into learning.activities(lesson_version_id, code, activity_type, position, instruction)
        values (version_row_id, activity_item->>'code', activity_item->>'type',
          activity_position, activity_item->>'instruction')
        on conflict (lesson_version_id, code) do update set
          activity_type = excluded.activity_type, position = excluded.position,
          instruction = excluded.instruction;

        question_position := 0;
        for question_item in select value from jsonb_array_elements(coalesce(activity_item->'questions', '[]'::jsonb))
        loop
          question_position := question_position + 1;
          insert into learning.questions(activity_id, code, position, prompt, answer_rule,
            correct_feedback, wrong_hint, explanation, parent_guide)
          select a.id, question_item->>'code', question_position, question_item->>'prompt',
            jsonb_build_object('value', question_item->>'answer'),
            question_item->>'correctFeedback', question_item->>'wrongHint',
            question_item->>'explanation', question_item->>'parentGuide'
          from learning.activities a
          where a.lesson_version_id = version_row_id and a.code = activity_item->>'code'
          on conflict (activity_id, code) do update set
            position = excluded.position, prompt = excluded.prompt,
            answer_rule = excluded.answer_rule, correct_feedback = excluded.correct_feedback,
            wrong_hint = excluded.wrong_hint, explanation = excluded.explanation,
            parent_guide = excluded.parent_guide;

          for choice_position in 1..jsonb_array_length(question_item->'choices')
          loop
            choice_item := question_item->'choices'->(choice_position - 1);
            insert into learning.question_choices(question_id, code, position, label)
            select q.id, (question_item->>'code') || '-' || choice_position::text,
              choice_position, choice_item #>> '{}'
            from learning.questions q
            join learning.activities a on a.id = q.activity_id
            where a.lesson_version_id = version_row_id and a.code = activity_item->>'code'
              and q.code = question_item->>'code'
            on conflict (question_id, code) do update set
              position = excluded.position, label = excluded.label;
          end loop;
        end loop;
      end loop;

      insert into learning.parent_guidance(lesson_version_id, summary, offline_activity, stop_signal)
      values (version_row_id, lesson_item#>>'{parentGuidance,summary}',
        lesson_item#>>'{parentGuidance,offlineActivity}',
        lesson_item#>>'{parentGuidance,stopSignal}')
      on conflict (lesson_version_id) do update set
        summary = excluded.summary, offline_activity = excluded.offline_activity,
        stop_signal = excluded.stop_signal;

      update learning.lesson_versions
      set status = 'published', reviewer_id = verified_admin_id,
        submitted_at = coalesce(submitted_at, now()), reviewed_at = now(), published_at = now()
      where id = version_row_id and status = 'draft';

      insert into learning.audit_logs(actor_id, action, resource_type, resource_id, before_data,
        after_data, metadata)
      values (verified_admin_id, 'lesson_published', 'lesson_version', version_row_id,
        jsonb_build_object('status', 'draft'),
        jsonb_build_object('status', 'published', 'version', (lesson_item#>>'{metadata,version}')::integer),
        jsonb_build_object('actorRole', 'system_admin',
          'approvalChannel', 'product_owner_instruction',
          'source', 'trusted_control_plane_import'));
    end if;

    result_items := result_items || jsonb_build_array(jsonb_build_object(
      'code', lesson_item->>'code', 'lessonVersionId', version_row_id,
      'status', 'published', 'wasAlreadyPublished', version_status = 'published'));
  end loop;

  return jsonb_build_object('lessonVersions', result_items,
    'publishedCount', jsonb_array_length(result_items),
    'approvalChannel', 'product_owner_instruction');
end;
$$;

revoke all on function learning_private.import_and_publish_content(jsonb, uuid)
  from public, anon, authenticated, service_role;
