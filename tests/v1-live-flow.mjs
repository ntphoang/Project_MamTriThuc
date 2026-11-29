import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';

const credentials = JSON.parse(
  await readFile(new URL('../.runtime/test-account.json', import.meta.url), 'utf8'),
);
assert.equal(typeof credentials.email, 'string', 'Test email is required');
assert.equal(typeof credentials.password, 'string', 'Test password is required');

const envText = [
  await readFile(new URL('../apps/frontend/.env', import.meta.url), 'utf8'),
  await readFile(new URL('../apps/frontend/.env.local', import.meta.url), 'utf8'),
].join('\n');
const env = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .map((line) => {
      const separator = line.indexOf('=');
      return separator > 0 ? [line.slice(0, separator), line.slice(separator + 1)] : [];
    })
    .filter((entry) => entry.length === 2),
);
const supabaseUrl = env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const apiUrl = env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
assert.ok(supabaseUrl && anonKey, 'Public Supabase config is required');

const supabase = createClient(supabaseUrl, anonKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

async function api(path, token, method = 'GET', body) {
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const code = payload?.error?.code ?? 'unknown';
    throw new Error(`${method} ${path.split('?')[0]} failed: HTTP ${response.status} (${code})`);
  }
  return payload;
}

function passed(name) {
  process.stdout.write(`PASS ${name}\n`);
}

let token;
try {
  const { data, error } = await supabase.auth.signInWithPassword(credentials);
  if (error || !data.session?.access_token)
    throw new Error(`Login failed: ${error?.code ?? 'unknown'}`);
  token = data.session.access_token;
  passed('email login');

  const me = await api('/v1/auth/me', token);
  assert.equal(me.user.userId, data.user.id);
  passed('bearer session');

  const { profiles } = await api('/v1/children', token);
  assert.ok(Array.isArray(profiles));
  const active = profiles.find((profile) => profile.profileStatus === 'active');
  if (!active && profiles.length) throw new Error('Test account has profiles but none is active');
  const childId =
    active?.id ??
    (
      await api('/v1/children', token, 'POST', {
        displayName: 'Người học',
        avatarKey: 'seedling',
      })
    ).profile.id;
  assert.ok(childId);
  passed(active ? 'reuse active profile' : 'create minimal profile');

  const { lessons } = await api(`/v1/children/${childId}/lessons`, token);
  assert.ok(Array.isArray(lessons) && lessons.length > 0, 'No published lessons');
  assert.ok(lessons.every((item) => item.skillName && item.skillDescription));
  assert.ok(lessons.every((item) => item.skillName !== item.skillCode));
  passed(`published lesson list (${lessons.length})`);

  const sourceDir = fileURLToPath(new URL('../content/vi/lessons/', import.meta.url));
  const sourceFiles = await readdir(sourceDir);
  const sources = await Promise.all(
    sourceFiles
      .filter((file) => file.endsWith('.json'))
      .map(async (file) => JSON.parse(await readFile(join(sourceDir, file), 'utf8'))),
  );
  const selected = lessons.find((lesson) => sources.some((source) => source.code === lesson.code));
  assert.ok(selected, 'No published lesson matches reviewed source');
  const source = sources.find((candidate) => candidate.code === selected.code);
  const lesson = await api(`/v1/lessons/${selected.lessonVersionId}?childId=${childId}`, token);
  assert.equal(lesson.skillName, selected.skillName);
  const questions = lesson.activities.flatMap((activity) => activity.questions);
  assert.ok(questions.length > 0, 'Lesson has no questions');
  passed('published lesson detail');

  const session = await api('/v1/learning-sessions', token, 'POST', {
    childId,
    lessonVersionId: selected.lessonVersionId,
  });
  assert.ok(session.sessionId);
  passed('start or resume learning session');

  const resumed = await api('/v1/learning-sessions', token, 'POST', {
    childId,
    lessonVersionId: selected.lessonVersionId,
  });
  assert.equal(resumed.sessionId, session.sessionId);
  assert.equal(resumed.isResumed, true);
  passed('resume same learning session');

  let answered = 0;
  for (const question of questions) {
    const sourceQuestion = source.activities
      .flatMap((activity) => activity.questions)
      .find((candidate) => candidate.code === question.code);
    assert.ok(sourceQuestion, `Missing reviewed source for question ${question.code}`);
    assert.ok(question.choices.some((choice) => choice.label === sourceQuestion.answer));
    const clientAttemptId = randomUUID();
    const attempt = await api(
      `/v1/learning-sessions/${session.sessionId}/attempts`,
      token,
      'POST',
      {
        questionId: question.id,
        clientAttemptId,
        answer: sourceQuestion.answer,
        usedHint: false,
      },
    );
    assert.equal(attempt.isCorrect, true, `Answer mismatch for ${question.code}`);
    if (answered === 0) {
      const duplicate = await api(
        `/v1/learning-sessions/${session.sessionId}/attempts`,
        token,
        'POST',
        {
          questionId: question.id,
          clientAttemptId,
          answer: sourceQuestion.answer,
          usedHint: false,
        },
      );
      assert.equal(duplicate.isDuplicate, true);
      passed('duplicate attempt is idempotent');
    }
    answered += 1;
  }
  passed(`submit reviewed answers (${answered})`);

  const complete = await api(`/v1/learning-sessions/${session.sessionId}/complete`, token, 'POST');
  assert.equal(complete.status, 'completed');
  passed('complete learning session');

  const progress = await api(`/v1/children/${childId}/progress`, token);
  assert.ok(
    progress.skills.some(
      (skill) =>
        skill.skillCode === selected.skillCode &&
        skill.completedSessions > 0 &&
        skill.skillName === selected.skillName &&
        Boolean(skill.skillDescription),
    ),
  );
  passed('read saved progress');
} finally {
  if (token) {
    const { error } = await supabase.auth.signOut();
    if (error) process.stderr.write(`WARN sign out failed: ${error.code ?? 'unknown'}\n`);
    else passed('sign out');
  }
}
