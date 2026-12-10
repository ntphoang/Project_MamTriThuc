import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';

test('API reports liveness without DB credentials and fails readiness safely', async () => {
  process.env.DB_PASSWORD = '';
  process.env.SIGNUP_ENABLED = 'false';
  process.env.NODE_ENV = 'test';
  const { handleRequest } = await import('../dist/http/request-handler.js');
  const server = createServer(
    (request, response) => void handleRequest(request, response),
  );
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    const health = await fetch(`${origin}/health`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), {
      status: 'ok',
      service: 'mam-tri-thuc-api',
    });
    const readiness = await fetch(`${origin}/ready`);
    assert.equal(readiness.status, 503);
    assert.deepEqual(await readiness.json(), { status: 'unavailable' });
    const missing = await fetch(`${origin}/v1/unknown`);
    assert.equal(missing.status, 404);
    const signupDisabled = await fetch(`${origin}/v1/auth/register`, {
      method: 'POST',
      headers: {
        Origin: 'http://localhost:8081',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'parent@example.com',
        password: 'password123',
      }),
    });
    assert.equal(signupDisabled.status, 404);
    const allowed = await fetch(`${origin}/health`, {
      headers: { Origin: 'http://localhost:8081' },
    });
    assert.equal(
      allowed.headers.get('Access-Control-Allow-Origin'),
      'http://localhost:8081',
    );
    const denied = await fetch(`${origin}/health`, {
      headers: { Origin: 'https://untrusted.example' },
    });
    assert.equal(denied.headers.get('Access-Control-Allow-Origin'), null);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test('production always disables pilot signup', () => {
  for (const nodeEnvironment of ['production', 'PRODUCTION']) {
    const enabled = execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "import('./apps/backend/dist/config/environment.js').then(({environment})=>process.stdout.write(String(environment.signupEnabled)))",
      ],
      {
        env: {
          ...process.env,
          NODE_ENV: nodeEnvironment,
          SIGNUP_ENABLED: 'true',
        },
        encoding: 'utf8',
      },
    );
    assert.equal(enabled, 'false');
  }
});

test('global handler preserves safe application errors and hides internal error details', async () => {
  const { withExceptionHandler } =
    await import('../dist/http/exception-handler.js');
  const { AppError } = await import('../dist/http/app-error.js');
  const handler = withExceptionHandler(async (request) => {
    if (request.url === '/expected')
      throw new AppError(409, 'CONFLICT', 'Already exists');
    throw new Error('secret-database-password SQL SELECT');
  });
  const server = createServer(
    (request, response) => void handler(request, response),
  );
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    const expected = await fetch(`${origin}/expected`);
    assert.equal(expected.status, 409);
    const expectedBody = await expected.json();
    assert.equal(expectedBody.error.code, 'CONFLICT');
    assert.equal(expectedBody.error.message, 'Already exists');
    const unexpected = await fetch(`${origin}/unexpected`);
    assert.equal(unexpected.status, 500);
    const body = await unexpected.json();
    assert.equal(body.error.code, 'INTERNAL_ERROR');
    assert.ok(body.error.requestId);
    assert.equal(unexpected.headers.get('X-Request-Id'), body.error.requestId);
    assert.equal(
      JSON.stringify(body).includes('secret-database-password'),
      false,
    );
    assert.equal(JSON.stringify(body).includes('stack'), false);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
