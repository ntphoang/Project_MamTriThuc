-- Explicitly document fail-closed content tables and cover every Stage 3 foreign key.

create policy curriculum_mappings_no_client_access on learning.curriculum_mappings
for all to anon, authenticated using (false) with check (false);
create policy learning_paths_no_client_access on learning.learning_paths
for all to anon, authenticated using (false) with check (false);
create policy learning_path_skills_no_client_access on learning.learning_path_skills
for all to anon, authenticated using (false) with check (false);
create policy lessons_no_client_access on learning.lessons
for all to anon, authenticated using (false) with check (false);
create policy lesson_versions_no_client_access on learning.lesson_versions
for all to anon, authenticated using (false) with check (false);
create policy media_assets_no_client_access on learning.media_assets
for all to anon, authenticated using (false) with check (false);
create policy activities_no_client_access on learning.activities
for all to anon, authenticated using (false) with check (false);
create policy questions_no_client_access on learning.questions
for all to anon, authenticated using (false) with check (false);
create policy question_choices_no_client_access on learning.question_choices
for all to anon, authenticated using (false) with check (false);
create policy parent_guidance_no_client_access on learning.parent_guidance
for all to anon, authenticated using (false) with check (false);

create index activities_media_asset_id_idx on learning.activities (media_asset_id)
where media_asset_id is not null;
create index lesson_progress_last_version_idx on learning.lesson_progress (last_lesson_version_id)
where last_lesson_version_id is not null;
create index lesson_progress_lesson_idx on learning.lesson_progress (lesson_id);
create index lesson_versions_reviewer_idx on learning.lesson_versions (reviewer_id)
where reviewer_id is not null;
create index media_assets_reviewer_idx on learning.media_assets (reviewer_id)
where reviewer_id is not null;
create index recommendations_version_idx on learning.recommendations (lesson_version_id);
create index skill_progress_skill_idx on learning.skill_progress (skill_id);
