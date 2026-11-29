-- Chặng 3: additive learning-content foundation.
-- Do not replay earlier repository migrations; production schema is the baseline.

do $$ begin
  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'learning' and t.typname = 'content_status') then
    create type learning.content_status as enum ('draft', 'in_review', 'published', 'archived');
  end if;
end $$;
do $$ begin
  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'learning' and t.typname = 'lesson_level') then
    create type learning.lesson_level as enum ('basic', 'practice', 'reinforcement', 'advanced');
  end if;
end $$;
do $$ begin
  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'learning' and t.typname = 'progress_stage') then
    create type learning.progress_stage as enum ('getting_started', 'practicing', 'reinforcing', 'ready_to_advance');
  end if;
end $$;
do $$ begin
  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'learning' and t.typname = 'learning_session_status') then
    create type learning.learning_session_status as enum ('active', 'completed', 'abandoned');
  end if;
end $$;

alter table learning.subjects add column if not exists locale text not null default 'vi-VN';
alter table learning.subjects add column if not exists description text;
alter table learning.skills add column if not exists description text;
alter table learning.skills add column if not exists position smallint not null default 1;

create table learning.curriculum_mappings (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid not null references learning.skills(id) on delete cascade,
  curriculum_code text not null,
  grade_reference text,
  description text,
  created_at timestamptz not null default now(),
  unique (skill_id, curriculum_code)
);

create table learning.learning_paths (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references learning.subjects(id) on delete restrict,
  code text not null unique,
  locale text not null,
  title text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table learning.learning_path_skills (
  learning_path_id uuid not null references learning.learning_paths(id) on delete cascade,
  skill_id uuid not null references learning.skills(id) on delete restrict,
  position smallint not null check (position > 0),
  primary key (learning_path_id, skill_id),
  unique (learning_path_id, position)
);

create table learning.lessons (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid not null references learning.skills(id) on delete restrict,
  code text not null unique,
  locale text not null,
  level learning.lesson_level not null,
  estimated_minutes smallint not null check (estimated_minutes between 5 and 15),
  created_at timestamptz not null default now()
);

create table learning.lesson_versions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references learning.lessons(id) on delete restrict,
  version integer not null check (version > 0),
  status learning.content_status not null default 'draft',
  title text not null,
  objective text not null,
  prerequisites jsonb not null default '[]'::jsonb check (jsonb_typeof(prerequisites) = 'array'),
  author_name text not null,
  reviewer_id uuid references learning.parent_profiles(id) on delete restrict,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  published_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lesson_id, version),
  constraint lesson_version_workflow_fields check (
    (status = 'draft' and reviewer_id is null and published_at is null)
    or (status = 'in_review' and submitted_at is not null and published_at is null)
    or (status = 'published' and reviewer_id is not null and reviewed_at is not null and published_at is not null)
    or (status = 'archived' and reviewer_id is not null and archived_at is not null)
  )
);

create table learning.media_assets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  locale text not null,
  media_type text not null check (media_type in ('image', 'audio', 'video')),
  storage_path text not null unique,
  alt_text text not null,
  rights_source text not null,
  rights_license text not null,
  status learning.content_status not null default 'draft',
  reviewer_id uuid references learning.parent_profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table learning.activities (
  id uuid primary key default gen_random_uuid(),
  lesson_version_id uuid not null references learning.lesson_versions(id) on delete cascade,
  code text not null,
  activity_type text not null check (activity_type in ('worked_example', 'choice', 'ordering', 'fill_blank', 'summary')),
  position smallint not null check (position > 0),
  instruction text not null,
  estimated_seconds integer check (estimated_seconds is null or estimated_seconds > 0),
  media_asset_id uuid references learning.media_assets(id) on delete restrict,
  unique (lesson_version_id, code),
  unique (lesson_version_id, position)
);

create table learning.questions (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references learning.activities(id) on delete cascade,
  code text not null,
  position smallint not null check (position > 0),
  prompt text not null,
  answer_rule jsonb not null check (jsonb_typeof(answer_rule) = 'object'),
  correct_feedback text not null,
  wrong_hint text not null,
  explanation text not null,
  unique (activity_id, code),
  unique (activity_id, position)
);

create table learning.question_choices (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references learning.questions(id) on delete cascade,
  code text not null,
  position smallint not null check (position > 0),
  label text not null,
  unique (question_id, code),
  unique (question_id, position),
  unique (question_id, label)
);

create table learning.parent_guidance (
  lesson_version_id uuid primary key references learning.lesson_versions(id) on delete cascade,
  summary text not null,
  offline_activity text,
  stop_signal text,
  created_at timestamptz not null default now()
);

create table learning.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  child_profile_id uuid not null references learning.child_profiles(id) on delete cascade,
  lesson_version_id uuid not null references learning.lesson_versions(id) on delete restrict,
  status learning.learning_session_status not null default 'active',
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint learning_session_completed_at check (
    (status = 'completed' and completed_at is not null) or status <> 'completed'
  )
);

create unique index learning_sessions_one_active_lesson_idx
  on learning.learning_sessions (child_profile_id, lesson_version_id) where status = 'active';

create table learning.attempts (
  id uuid primary key default gen_random_uuid(),
  learning_session_id uuid not null references learning.learning_sessions(id) on delete cascade,
  question_id uuid not null references learning.questions(id) on delete restrict,
  client_attempt_id uuid not null,
  submitted_answer jsonb not null,
  is_correct boolean not null,
  used_hint boolean not null default false,
  created_at timestamptz not null default now(),
  unique (learning_session_id, client_attempt_id)
);

create table learning.lesson_progress (
  child_profile_id uuid not null references learning.child_profiles(id) on delete cascade,
  lesson_id uuid not null references learning.lessons(id) on delete cascade,
  completed_sessions integer not null default 0 check (completed_sessions >= 0),
  last_lesson_version_id uuid references learning.lesson_versions(id) on delete restrict,
  updated_at timestamptz not null default now(),
  primary key (child_profile_id, lesson_id)
);

create table learning.skill_progress (
  child_profile_id uuid not null references learning.child_profiles(id) on delete cascade,
  skill_id uuid not null references learning.skills(id) on delete cascade,
  stage learning.progress_stage not null default 'getting_started',
  completed_sessions integer not null default 0 check (completed_sessions >= 0),
  stable_correct_sessions integer not null default 0 check (stable_correct_sessions >= 0),
  updated_at timestamptz not null default now(),
  primary key (child_profile_id, skill_id)
);

create table learning.recommendations (
  id uuid primary key default gen_random_uuid(),
  child_profile_id uuid not null references learning.child_profiles(id) on delete cascade,
  lesson_version_id uuid not null references learning.lesson_versions(id) on delete cascade,
  reason_code text not null check (reason_code in ('not_started', 'needs_reinforcement', 'used_many_hints', 'ready_to_advance', 'continue_session')),
  priority smallint not null default 1,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  consumed_at timestamptz
);

create index curriculum_mappings_skill_idx on learning.curriculum_mappings (skill_id);
create index learning_paths_subject_idx on learning.learning_paths (subject_id);
create index learning_path_skills_skill_idx on learning.learning_path_skills (skill_id);
create index lessons_skill_level_idx on learning.lessons (skill_id, level);
create index lesson_versions_lesson_status_idx on learning.lesson_versions (lesson_id, status);
create index activities_version_idx on learning.activities (lesson_version_id, position);
create index questions_activity_idx on learning.questions (activity_id, position);
create index question_choices_question_idx on learning.question_choices (question_id, position);
create index learning_sessions_child_status_idx on learning.learning_sessions (child_profile_id, status);
create index learning_sessions_version_idx on learning.learning_sessions (lesson_version_id);
create index attempts_question_idx on learning.attempts (question_id);
create index recommendations_active_idx on learning.recommendations (child_profile_id, priority, created_at desc) where consumed_at is null;
create index skills_subject_id_idx on learning.skills (subject_id);
create index child_learning_goals_skill_id_idx on learning.child_learning_goals (skill_id);
create index audit_logs_actor_id_idx on learning.audit_logs (actor_id);
create index consent_records_parent_id_idx on learning.consent_records (parent_id);
create index consent_records_child_profile_id_idx on learning.consent_records (child_profile_id);

create or replace function learning.protect_published_lesson_version()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.status = 'published' and (new.title, new.objective, new.prerequisites, new.lesson_id, new.version)
    is distinct from (old.title, old.objective, old.prerequisites, old.lesson_id, old.version) then
    raise exception 'published_lesson_version_is_immutable';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger lesson_versions_protect_published
before update on learning.lesson_versions for each row execute function learning.protect_published_lesson_version();

create or replace function learning.audit_lesson_workflow()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.status is distinct from new.status and new.status in ('in_review', 'published', 'archived') then
    insert into learning.audit_logs(actor_id, action, resource_type, resource_id, metadata)
    values ((select auth.uid()), 'lesson_' || new.status::text, 'lesson_version', new.id,
      jsonb_build_object('fromStatus', old.status, 'toStatus', new.status, 'version', new.version));
  end if;
  return new;
end;
$$;

create trigger lesson_versions_audit_workflow
after update of status on learning.lesson_versions for each row execute function learning.audit_lesson_workflow();

create or replace function learning.can_access_child(target_child_id uuid, raw_device_token text default null)
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from learning.child_profiles c
    where c.id = target_child_id and c.profile_status = 'active'
      and (
        c.parent_id = (select auth.uid())
        or exists (
          select 1 from learning.child_device_sessions s
          join learning.child_device_links l on l.device_id = s.device_id
          where l.child_profile_id = c.id and s.revoked_at is null and s.expires_at > now()
            and raw_device_token is not null
            and s.token_hash = encode(extensions.digest(raw_device_token, 'sha256'), 'hex')
        )
      )
  );
$$;

revoke all on function learning.can_access_child(uuid, text) from public, anon, authenticated;

create or replace function learning.prevent_published_content_mutation()
returns trigger language plpgsql set search_path = '' as $$
declare current_status learning.content_status;
begin
  select status into current_status from learning.lesson_versions
  where id = coalesce(new.lesson_version_id, old.lesson_version_id);
  if current_status in ('published', 'archived') then raise exception 'published_content_is_immutable'; end if;
  return coalesce(new, old);
end;
$$;

create trigger activities_protect_published before insert or update or delete on learning.activities
for each row execute function learning.prevent_published_content_mutation();

create or replace function learning.prevent_published_question_mutation()
returns trigger language plpgsql set search_path = '' as $$
declare current_status learning.content_status;
begin
  select lv.status into current_status from learning.lesson_versions lv
  join learning.activities a on a.lesson_version_id = lv.id
  where a.id = coalesce(new.activity_id, old.activity_id);
  if current_status in ('published', 'archived') then raise exception 'published_content_is_immutable'; end if;
  return coalesce(new, old);
end;
$$;
create trigger questions_protect_published before insert or update or delete on learning.questions
for each row execute function learning.prevent_published_question_mutation();

create or replace function learning.prevent_published_choice_mutation()
returns trigger language plpgsql set search_path = '' as $$
declare current_status learning.content_status;
begin
  select lv.status into current_status from learning.lesson_versions lv
  join learning.activities a on a.lesson_version_id = lv.id
  join learning.questions q on q.activity_id = a.id
  where q.id = coalesce(new.question_id, old.question_id);
  if current_status in ('published', 'archived') then raise exception 'published_content_is_immutable'; end if;
  return coalesce(new, old);
end;
$$;
create trigger question_choices_protect_published before insert or update or delete on learning.question_choices
for each row execute function learning.prevent_published_choice_mutation();

create trigger parent_guidance_protect_published before insert or update or delete on learning.parent_guidance
for each row execute function learning.prevent_published_content_mutation();

alter table learning.curriculum_mappings enable row level security;
alter table learning.learning_paths enable row level security;
alter table learning.learning_path_skills enable row level security;
alter table learning.lessons enable row level security;
alter table learning.lesson_versions enable row level security;
alter table learning.media_assets enable row level security;
alter table learning.activities enable row level security;
alter table learning.questions enable row level security;
alter table learning.question_choices enable row level security;
alter table learning.parent_guidance enable row level security;
alter table learning.learning_sessions enable row level security;
alter table learning.attempts enable row level security;
alter table learning.lesson_progress enable row level security;
alter table learning.skill_progress enable row level security;
alter table learning.recommendations enable row level security;

create policy learning_sessions_parent_select on learning.learning_sessions for select to authenticated
using (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));
create policy attempts_parent_select on learning.attempts for select to authenticated
using (exists (select 1 from learning.learning_sessions s join learning.child_profiles c on c.id = s.child_profile_id where s.id = learning_session_id and c.parent_id = (select auth.uid())));
create policy lesson_progress_parent_select on learning.lesson_progress for select to authenticated
using (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));
create policy skill_progress_parent_select on learning.skill_progress for select to authenticated
using (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));
create policy recommendations_parent_select on learning.recommendations for select to authenticated
using (exists (select 1 from learning.child_profiles c where c.id = child_profile_id and c.parent_id = (select auth.uid())));

revoke all on learning.curriculum_mappings, learning.learning_paths, learning.learning_path_skills,
  learning.lessons, learning.lesson_versions, learning.media_assets, learning.activities,
  learning.questions, learning.question_choices, learning.parent_guidance, learning.learning_sessions,
  learning.attempts, learning.lesson_progress, learning.skill_progress, learning.recommendations
from anon, authenticated;

grant select on learning.learning_sessions, learning.attempts, learning.lesson_progress,
  learning.skill_progress, learning.recommendations to authenticated;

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
        'id', q.id, 'code', q.code, 'prompt', q.prompt,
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

create or replace function learning.start_learning_session(
  target_child_id uuid, target_lesson_version_id uuid, raw_device_token text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare session_row learning.learning_sessions; resumed boolean := true;
begin
  if not learning.can_access_child(target_child_id, raw_device_token) then raise exception 'child_access_denied'; end if;
  if not exists (select 1 from learning.lesson_versions where id = target_lesson_version_id and status = 'published')
    then raise exception 'published_lesson_not_found'; end if;
  select * into session_row from learning.learning_sessions
    where child_profile_id = target_child_id and lesson_version_id = target_lesson_version_id and status = 'active';
  if session_row.id is null then
    resumed := false;
    insert into learning.learning_sessions(child_profile_id, lesson_version_id)
      values (target_child_id, target_lesson_version_id) returning * into session_row;
  end if;
  return jsonb_build_object('sessionId', session_row.id, 'lessonVersionId', session_row.lesson_version_id,
    'status', 'active', 'isResumed', resumed);
end;
$$;

create or replace function learning.submit_learning_attempt(
  target_session_id uuid, target_question_id uuid, target_client_attempt_id uuid,
  submitted_answer jsonb, used_hint boolean, raw_device_token text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare session_row learning.learning_sessions; question_row learning.questions; attempt_row learning.attempts; duplicate boolean := false;
begin
  select * into session_row from learning.learning_sessions where id = target_session_id and status = 'active';
  if session_row.id is null or not learning.can_access_child(session_row.child_profile_id, raw_device_token)
    then raise exception 'learning_session_not_found_or_denied'; end if;
  select q.* into question_row from learning.questions q join learning.activities a on a.id = q.activity_id
    where q.id = target_question_id and a.lesson_version_id = session_row.lesson_version_id;
  if question_row.id is null then raise exception 'question_not_in_session_version'; end if;
  select * into attempt_row from learning.attempts
    where learning_session_id = target_session_id and client_attempt_id = target_client_attempt_id;
  if attempt_row.id is not null then duplicate := true;
  else
    insert into learning.attempts(learning_session_id, question_id, client_attempt_id, submitted_answer, is_correct, used_hint)
      values (target_session_id, target_question_id, target_client_attempt_id, submitted_answer,
        question_row.answer_rule -> 'value' = submitted_answer, used_hint) returning * into attempt_row;
  end if;
  return jsonb_build_object('attemptId', attempt_row.id, 'isCorrect', attempt_row.is_correct,
    'isDuplicate', duplicate, 'feedback', case when attempt_row.is_correct then question_row.correct_feedback else question_row.explanation end,
    'hint', case when attempt_row.is_correct then null else question_row.wrong_hint end);
end;
$$;

create or replace function learning.complete_learning_session(
  target_session_id uuid, raw_device_token text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare session_row learning.learning_sessions; lesson_row learning.lessons; stage learning.progress_stage; correct_count integer; total_count integer; hint_count integer;
begin
  select * into session_row from learning.learning_sessions where id = target_session_id;
  if session_row.id is null or not learning.can_access_child(session_row.child_profile_id, raw_device_token)
    then raise exception 'learning_session_not_found_or_denied'; end if;
  if session_row.status = 'completed' then
    select sp.stage into stage from learning.skill_progress sp join learning.lessons l on l.skill_id = sp.skill_id
      join learning.lesson_versions lv on lv.lesson_id = l.id where lv.id = session_row.lesson_version_id and sp.child_profile_id = session_row.child_profile_id limit 1;
    return jsonb_build_object('sessionId', session_row.id, 'status', 'completed', 'progressStage', coalesce(stage, 'getting_started'::learning.progress_stage));
  end if;
  select l.* into lesson_row from learning.lessons l join learning.lesson_versions lv on lv.lesson_id = l.id where lv.id = session_row.lesson_version_id;
  select count(*), count(*) filter (where is_correct), count(*) filter (where used_hint)
    into total_count, correct_count, hint_count from learning.attempts where learning_session_id = target_session_id;
  if total_count = 0 then raise exception 'session_has_no_attempts'; end if;
  stage := case when hint_count >= 2 or correct_count * 100 / total_count < 60 then 'reinforcing'::learning.progress_stage
    when correct_count = total_count and hint_count = 0 then 'practicing'::learning.progress_stage
    else 'getting_started'::learning.progress_stage end;
  update learning.learning_sessions set status = 'completed', completed_at = now(), updated_at = now() where id = target_session_id;
  insert into learning.lesson_progress(child_profile_id, lesson_id, completed_sessions, last_lesson_version_id)
    values (session_row.child_profile_id, lesson_row.id, 1, session_row.lesson_version_id)
    on conflict (child_profile_id, lesson_id) do update set completed_sessions = learning.lesson_progress.completed_sessions + 1,
      last_lesson_version_id = excluded.last_lesson_version_id, updated_at = now();
  insert into learning.skill_progress(child_profile_id, skill_id, stage, completed_sessions, stable_correct_sessions)
    values (session_row.child_profile_id, lesson_row.skill_id, stage, 1, case when correct_count = total_count and hint_count = 0 then 1 else 0 end)
    on conflict (child_profile_id, skill_id) do update set
      completed_sessions = learning.skill_progress.completed_sessions + 1,
      stable_correct_sessions = case when correct_count = total_count and hint_count = 0 then learning.skill_progress.stable_correct_sessions + 1 else learning.skill_progress.stable_correct_sessions end,
      stage = case when learning.skill_progress.stable_correct_sessions + case when correct_count = total_count and hint_count = 0 then 1 else 0 end >= 2
        then 'ready_to_advance'::learning.progress_stage else excluded.stage end, updated_at = now()
    returning learning.skill_progress.stage into stage;
  return jsonb_build_object('sessionId', session_row.id, 'status', 'completed', 'progressStage', stage);
end;
$$;

create or replace function learning.get_child_skill_progress(target_child_id uuid, raw_device_token text default null)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare result jsonb;
begin
  if not learning.can_access_child(target_child_id, raw_device_token) then raise exception 'child_access_denied'; end if;
  select jsonb_build_object('childId', target_child_id, 'skills', coalesce(jsonb_agg(jsonb_build_object(
    'skillId', sp.skill_id, 'skillCode', s.code, 'stage', sp.stage, 'completedSessions', sp.completed_sessions
  ) order by s.position), '[]'::jsonb)) into result
  from learning.skill_progress sp join learning.skills s on s.id = sp.skill_id where sp.child_profile_id = target_child_id;
  return result;
end;
$$;

create or replace function learning.get_child_recommendation(target_child_id uuid, raw_device_token text default null)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare result jsonb;
begin
  if not learning.can_access_child(target_child_id, raw_device_token) then raise exception 'child_access_denied'; end if;
  select jsonb_build_object('lesson', jsonb_build_object('lessonId', l.id, 'lessonVersionId', lv.id, 'code', l.code,
    'skillCode', s.code, 'level', l.level, 'estimatedMinutes', l.estimated_minutes, 'title', lv.title, 'objective', lv.objective),
    'reasonCode', case when ls.id is not null then 'continue_session' else 'not_started' end, 'sessionId', ls.id)
  into result from learning.lesson_versions lv join learning.lessons l on l.id = lv.lesson_id
  join learning.skills s on s.id = l.skill_id
  left join learning.learning_sessions ls on ls.lesson_version_id = lv.id and ls.child_profile_id = target_child_id and ls.status = 'active'
  where lv.status = 'published' order by (ls.id is not null) desc, s.position, l.level limit 1;
  if result is null then raise exception 'recommendation_not_found'; end if;
  return result;
end;
$$;

revoke all on function learning.get_published_lesson(uuid, uuid, text), learning.start_learning_session(uuid, uuid, text),
  learning.submit_learning_attempt(uuid, uuid, uuid, jsonb, boolean, text), learning.complete_learning_session(uuid, text),
  learning.get_child_skill_progress(uuid, text), learning.get_child_recommendation(uuid, text)
from public, anon, authenticated;
grant execute on function learning.get_published_lesson(uuid, uuid, text), learning.start_learning_session(uuid, uuid, text),
  learning.submit_learning_attempt(uuid, uuid, uuid, jsonb, boolean, text), learning.complete_learning_session(uuid, text),
  learning.get_child_skill_progress(uuid, text), learning.get_child_recommendation(uuid, text)
to anon, authenticated;
