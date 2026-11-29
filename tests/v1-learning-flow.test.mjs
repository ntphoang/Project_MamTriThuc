import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const parentId = '11111111-1111-4111-8111-111111111111';
const otherParentId = '22222222-2222-4222-8222-222222222222';
const childId = '33333333-3333-4333-8333-333333333333';
const lessonVersionId = '44444444-4444-4444-8444-444444444444';
const sessionId = '55555555-5555-4555-8555-555555555555';
const questionId = '66666666-6666-4666-8666-666666666666';
const attemptId = '77777777-7777-4777-8777-777777777777';

function send(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
}

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
}

async function listen(server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return server.address().port;
}

test('parent can create a minimal profile, learn a published lesson and read progress; another parent is denied', async () => {
  let profile = null;
  const calls = [];
  const mockSupabase = createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const token = request.headers.authorization?.replace('Bearer ', '');
    const ownerId =
      token === 'test-parent-token'
        ? parentId
        : token === 'other-parent-token'
          ? otherParentId
          : null;
    if (url.pathname === '/auth/v1/user')
      return ownerId
        ? send(response, 200, { id: ownerId })
        : send(response, 401, { message: 'invalid' });
    if (!url.pathname.startsWith('/rest/v1/') || !ownerId)
      return send(response, 401, { message: 'unauthorized' });
    const path = url.pathname.slice('/rest/v1/'.length);
    const input = await readBody(request);
    calls.push({ path, token, input });
    if (path === 'parent_profiles' && request.method === 'POST') return send(response, 201, null);
    if (path === 'child_profiles' && request.method === 'GET')
      return send(response, 200, profile && ownerId === parentId ? [profile] : []);
    if (path === 'child_profiles' && request.method === 'POST') {
      profile = {
        id: childId,
        parent_id: parentId,
        display_name: input.display_name,
        profile_status: 'active',
        created_at: new Date().toISOString(),
      };
      return send(response, 201, [profile]);
    }
    if (input.target_child_id && input.target_child_id !== childId)
      return send(response, 403, { message: 'forbidden' });
    if (ownerId !== parentId) return send(response, 403, { message: 'forbidden' });
    if (path === 'skills' && request.method === 'GET')
      return send(response, 200, [
        {
          code: 'TV-RC-01',
          name: 'Tìm thông tin trong bài đọc',
          description: 'Đọc và tìm người, vật hoặc việc được nhắc đến.',
        },
      ]);
    if (path === 'rpc/get_child_published_lessons')
      return send(response, 200, {
        lessons: [
          {
            lessonVersionId,
            lessonId: lessonVersionId,
            code: 'TV-01',
            skillCode: 'TV-RC-01',
            title: 'Bài học test',
            objective: 'Đọc hiểu',
            level: 'basic',
            estimatedMinutes: 5,
          },
        ],
      });
    if (path === 'rpc/get_published_lesson')
      return send(response, 200, {
        lessonVersionId,
        lessonId: lessonVersionId,
        code: 'TV-01',
        skillCode: 'TV-RC-01',
        title: 'Bài học test',
        objective: 'Đọc hiểu',
        level: 'basic',
        estimatedMinutes: 5,
        activities: [
          {
            id: 'activity',
            code: 'A',
            type: 'quiz',
            position: 1,
            instruction: 'Đọc',
            questions: [
              {
                id: questionId,
                code: 'Q1',
                prompt: 'Chọn đáp án',
                parentGuide: null,
                choices: [{ id: 'choice', code: 'C', label: 'Đúng' }],
              },
            ],
          },
        ],
      });
    if (path === 'rpc/start_learning_session')
      return send(response, 200, {
        sessionId,
        lessonVersionId,
        status: 'active',
        isResumed: false,
      });
    if (path === 'rpc/submit_learning_attempt')
      return send(response, 200, {
        attemptId,
        isCorrect: true,
        isDuplicate: false,
        feedback: 'Đúng rồi',
        hint: null,
      });
    if (path === 'rpc/complete_learning_session')
      return send(response, 200, { sessionId, status: 'completed', progressStage: 'practicing' });
    if (path === 'rpc/get_child_skill_progress')
      return send(response, 200, {
        childId,
        skills: [
          { skillId: 'skill', skillCode: 'TV-RC-01', stage: 'practicing', completedSessions: 1 },
        ],
      });
    send(response, 404, { message: 'missing' });
  });
  const mockPort = await listen(mockSupabase);
  const portServer = createServer();
  const backendPort = await listen(portServer);
  portServer.close();
  await once(portServer, 'close');
  const backend = spawn(process.execPath, ['dist/main.js'], {
    cwd: new URL('../apps/backend/', import.meta.url),
    env: {
      ...process.env,
      HOST: '127.0.0.1',
      PORT: String(backendPort),
      SUPABASE_URL: `http://127.0.0.1:${mockPort}`,
      SUPABASE_ANON_KEY: 'public-test-key',
    },
    stdio: 'ignore',
  });
  const base = `http://127.0.0.1:${backendPort}`;
  async function api(path, token = 'test-parent-token', options = {}) {
    const response = await fetch(`${base}${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    return { status: response.status, body: await response.json() };
  }
  try {
    let ready = false;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      try {
        ready = (await fetch(`${base}/health`)).ok;
      } catch {
        /* backend starting */
      }
      if (ready) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.equal(ready, true);
    assert.deepEqual((await api('/v1/children')).body.profiles, []);
    const created = await api('/v1/children', 'test-parent-token', {
      method: 'POST',
      body: JSON.stringify({ displayName: 'Người học', avatarKey: 'seedling' }),
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.profile.id, childId);
    assert.equal((await api('/v1/children')).body.profiles.length, 1);
    const list = await api(`/v1/children/${childId}/lessons`);
    assert.equal(list.body.lessons[0].lessonVersionId, lessonVersionId);
    assert.equal(list.body.lessons[0].skillName, 'Tìm thông tin trong bài đọc');
    assert.equal(
      list.body.lessons[0].skillDescription,
      'Đọc và tìm người, vật hoặc việc được nhắc đến.',
    );
    assert.equal(
      (await api(`/v1/lessons/${lessonVersionId}?childId=${childId}`)).body.activities.length,
      1,
    );
    assert.equal(
      (
        await api('/v1/learning-sessions', 'test-parent-token', {
          method: 'POST',
          body: JSON.stringify({ childId, lessonVersionId }),
        })
      ).body.sessionId,
      sessionId,
    );
    assert.equal(
      (
        await api(`/v1/learning-sessions/${sessionId}/attempts`, 'test-parent-token', {
          method: 'POST',
          body: JSON.stringify({
            questionId,
            clientAttemptId: attemptId,
            answer: 'Đúng',
            usedHint: false,
          }),
        })
      ).body.isCorrect,
      true,
    );
    assert.equal(
      (
        await api(`/v1/learning-sessions/${sessionId}/complete`, 'test-parent-token', {
          method: 'POST',
        })
      ).body.status,
      'completed',
    );
    const progress = await api(`/v1/children/${childId}/progress`);
    assert.equal(progress.body.skills[0].completedSessions, 1);
    assert.equal(progress.body.skills[0].skillName, 'Tìm thông tin trong bài đọc');
    assert.equal((await api(`/v1/children/${childId}/lessons`, 'other-parent-token')).status, 401);
    assert.ok(
      calls.some(
        (call) =>
          call.path === 'rpc/submit_learning_attempt' && call.input.target_session_id === sessionId,
      ),
    );
  } finally {
    backend.kill();
    if (backend.exitCode === null) await once(backend, 'exit');
    mockSupabase.close();
    await once(mockSupabase, 'close');
  }
});
