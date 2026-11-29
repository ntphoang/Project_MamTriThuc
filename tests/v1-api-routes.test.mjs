import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { get } from 'node:http';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const port = 33337;
const base = `http://127.0.0.1:${port}`;

async function response(path) {
  return new Promise((resolve, reject) => {
    get(`${base}${path}`, (incoming) => {
      incoming.resume();
      incoming.on('end', () => resolve(incoming.statusCode));
    }).on('error', reject);
  });
}

test('V1 exposes health and rejects unauthenticated learning while retired routes are absent', async () => {
  const server = spawn(process.execPath, ['dist/main.js'], {
    cwd: new URL('../apps/backend/', import.meta.url),
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
    stdio: 'ignore',
  });
  try {
    let isReady = false;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      try {
        isReady = (await response('/health')) === 200;
      } catch {
        /* server starting */
      }
      if (isReady) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.equal(isReady, true);
    assert.equal(await response('/v1/children'), 401);
    assert.equal(await response('/v1/children/none/lessons'), 401);
    assert.equal(await response('/v1/learning-sessions'), 401);
    assert.equal(await response('/v1/device-link/claim'), 404);
    assert.equal(await response('/v1/admin/access'), 404);
  } finally {
    server.kill();
    if (server.exitCode === null) await once(server, 'exit');
  }
});
