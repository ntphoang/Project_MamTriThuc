import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { test } from 'node:test';
import { SignJWT } from 'jose';
import { setTimeout } from 'node:timers/promises';
import { TextEncoder } from 'node:util';

test(
  'JWT login, rotation, replay revocation and logout with MariaDB',
  { skip: process.env.RUN_DB_TESTS !== '1' },
  async () => {
    const { getDatabasePool, closeDatabasePool } =
      await import('../dist/database/database-pool.js');
    const { hashPassword } =
      await import('../dist/modules/auth/password-service.js');
    const { handleRequest } = await import('../dist/http/request-handler.js');
    const parentId = randomUUID();
    const email = 'test-' + parentId + '@example.invalid';
    const registeredEmail = 'signup-' + parentId + '@example.invalid';
    const extraEmails = [];
    const password = randomBytes(24).toString('hex');
    const pool = getDatabasePool();
    const server = createServer(
      (request, response) => void handleRequest(request, response),
    );
    try {
      await pool.query(
        'INSERT INTO parents(parent_id,email,password_hash) VALUES (?,?,?)',
        [parentId, email, await hashPassword(password)],
      );
      server.listen(0, '127.0.0.1');
      await once(server, 'listening');
      const base = 'http://127.0.0.1:' + server.address().port + '/v1/auth/';
      const origin = process.env.WEB_ORIGIN ?? 'http://localhost:8081';
      const signup = (pass, passwordConfirmation = pass) =>
        fetch(base + 'register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Origin: origin },
          body: JSON.stringify({
            email: registeredEmail.toUpperCase(),
            password: pass,
            passwordConfirmation,
          }),
        });
      assert.equal((await signup('short')).status, 400);
      const created = await signup('valid-pass-123', 'valid-pass-123');
      assert.equal(created.status, 201);
      assert.ok(created.headers.get('set-cookie').includes('HttpOnly'));
      const duplicate = await signup('valid-pass-123');
      assert.equal(duplicate.status, 409);
      assert.equal(duplicate.headers.get('set-cookie'), null);
      const registeredRows = await pool.query(
        'SELECT p.parent_id, COUNT(s.session_id) AS session_count FROM parents p LEFT JOIN auth_sessions s ON s.parent_id=p.parent_id WHERE p.email=? GROUP BY p.parent_id',
        [registeredEmail],
      );
      assert.equal(Number(registeredRows[0].session_count), 1);
      for (let attempt = 0; attempt < 3; attempt++) {
        const extraEmail = `signup-${parentId}-extra${attempt}@example.invalid`;
        extraEmails.push(extraEmail);
        const extra = await fetch(base + 'register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Origin: origin },
          body: JSON.stringify({
            email: extraEmail,
            password: 'valid-pass-123',
          }),
        });
        assert.equal(extra.status, 201);
      }
      assert.equal((await signup('valid-pass-123')).status, 429);
      const registeredLogin = await fetch(base + 'login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: origin },
        body: JSON.stringify({
          email: registeredEmail,
          password: 'valid-pass-123',
        }),
      });
      assert.equal(registeredLogin.status, 200);
      async function signIn(pass = password) {
        return fetch(base + 'login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Origin: origin },
          body: JSON.stringify({ email, password: pass }),
        });
      }
      assert.equal((await signIn('incorrect')).status, 401);
      const login = await signIn();
      assert.equal(login.status, 200);
      const cookie = login.headers.get('set-cookie').split(';')[0];
      assert.ok(login.headers.get('set-cookie').includes('HttpOnly'));
      const { accessToken } = await login.json();
      const me = (token) =>
        fetch(base + 'me', { headers: { Authorization: 'Bearer ' + token } });
      assert.equal((await me(accessToken)).status, 200);
      assert.equal(
        (await me(accessToken.slice(0, -8) + 'modified')).status,
        401,
      );
      const sessionId = cookie.split('=')[1].split('.')[0];
      const expired = await new SignJWT({ sessionId })
        .setProtectedHeader({ alg: 'HS256' })
        .setSubject(parentId)
        .setIssuer('mam-tri-thuc-api')
        .setAudience('mam-tri-thuc-client')
        .setIssuedAt(Math.floor(Date.now() / 1000) - 1000)
        .setExpirationTime(Math.floor(Date.now() / 1000) - 1)
        .sign(new TextEncoder().encode(process.env.JWT_SECRET));
      assert.equal((await me(expired)).status, 401);
      const refreshOld = () =>
        fetch(base + 'refresh', {
          method: 'POST',
          headers: { Cookie: cookie, Origin: origin },
        });
      const [rotate, concurrent] = await Promise.all([
        refreshOld(),
        refreshOld(),
      ]);
      assert.equal(rotate.status, 200);
      assert.equal(concurrent.status, 200);
      assert.equal(
        rotate.headers.get('set-cookie'),
        concurrent.headers.get('set-cookie'),
      );
      assert.notEqual(rotate.headers.get('set-cookie').split(';')[0], cookie);
      assert.equal(
        (await me((await rotate.clone().json()).accessToken)).status,
        200,
      );
      await setTimeout(11000);
      assert.equal((await refreshOld()).status, 401);
      assert.equal((await me((await rotate.json()).accessToken)).status, 401);
      const next = await signIn();
      const nextToken = (await next.json()).accessToken;
      const logout = await fetch(base + 'logout', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + nextToken, Origin: origin },
      });
      assert.equal(logout.status, 204);
      assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
      assert.equal((await me(nextToken)).status, 401);
      assert.equal((await fetch(base + 'me')).status, 401);
    } finally {
      if (server.listening)
        await new Promise((resolve) => server.close(resolve));
      await pool.query('DELETE FROM parents WHERE parent_id=?', [parentId]);
      await pool.query('DELETE FROM parents WHERE email=?', [registeredEmail]);
      for (const extraEmail of extraEmails)
        await pool.query('DELETE FROM parents WHERE email=?', [extraEmail]);
      await closeDatabasePool();
    }
  },
);
