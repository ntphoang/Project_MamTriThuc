import assert from 'node:assert/strict';
import { createHash, randomUUID, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { createServer as createTcpServer } from 'node:net';
import { once } from 'node:events';
import { test } from 'node:test';
import { SignJWT } from 'jose';
import { setTimeout } from 'node:timers/promises';
import { TextEncoder } from 'node:util';

test(
  'JWT login, rotation, replay revocation and logout with MariaDB',
  { skip: process.env.RUN_DB_TESTS !== '1' },
  async () => {
    const messages = [];
    const smtp = createTcpServer((socket) => {
      socket.write('220 localhost ESMTP\r\n');
      let buffer = '';
      let isData = false;
      let message = '';
      socket.on('data', (chunk) => {
        buffer += chunk.toString();
        while (buffer.includes('\r\n')) {
          const lineEnd = buffer.indexOf('\r\n');
          const line = buffer.slice(0, lineEnd);
          buffer = buffer.slice(lineEnd + 2);
          if (isData) {
            if (line === '.') {
              messages.push(message);
              message = '';
              isData = false;
              socket.write('250 queued\r\n');
            } else message += line + '\n';
          } else if (/^EHLO|^HELO/i.test(line))
            socket.write('250-localhost\r\n250 AUTH PLAIN LOGIN\r\n');
          else if (/^AUTH/i.test(line)) socket.write('235 authenticated\r\n');
          else if (/^MAIL FROM:|^RCPT TO:/i.test(line))
            socket.write('250 OK\r\n');
          else if (line === 'DATA') {
            isData = true;
            socket.write('354 continue\r\n');
          } else if (line === 'QUIT') {
            socket.write('221 bye\r\n');
            socket.end();
          } else socket.write('250 OK\r\n');
        }
      });
    });
    smtp.listen(0, '127.0.0.1');
    await once(smtp, 'listening');
    process.env.SIGNUP_ENABLED = 'true';
    process.env.NODE_ENV = 'test';
    process.env.SMTP_HOST = '127.0.0.1';
    process.env.SMTP_PORT = String(smtp.address().port);
    process.env.SMTP_USER = 'test';
    process.env.SMTP_PASSWORD = 'test';
    process.env.SMTP_FROM = 'test@example.invalid';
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
      assert.equal(created.status, 202);
      assert.equal(created.headers.get('set-cookie'), null);
      const duplicate = await signup('valid-pass-123');
      assert.equal(duplicate.status, 409);
      assert.equal(duplicate.headers.get('set-cookie'), null);
      const registeredRows = await pool.query(
        'SELECT p.parent_id, COUNT(s.session_id) AS session_count FROM parents p LEFT JOIN auth_sessions s ON s.parent_id=p.parent_id WHERE p.email=? GROUP BY p.parent_id',
        [registeredEmail],
      );
      assert.equal(Number(registeredRows[0].session_count), 0);
      const resend = () =>
        fetch(base + 'resend-verification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Origin: origin },
          body: JSON.stringify({ email: registeredEmail }),
        });
      assert.equal((await resend()).status, 202);
      assert.equal(messages.length, 2);
      assert.equal((await resend()).status, 429);
      for (let attempt = 0; attempt < 1; attempt++) {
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
        assert.equal(extra.status, 202);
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
      assert.equal(registeredLogin.status, 403);
      const decodedMail = messages[0].replace(/=\n/g, '').replace(/=3D/g, '=');
      const token = /verify-email\?token=([a-f0-9]{64})/.exec(decodedMail)?.[1];
      assert.ok(token);
      const tokenRows = await pool.query(
        'SELECT COUNT(*) AS count FROM email_verification_tokens WHERE token_hash=? AND expires_at>UTC_TIMESTAMP(3)',
        [createHash('sha256').update(token).digest('hex')],
      );
      assert.equal(Number(tokenRows[0].count), 1);
      const verify = () =>
        fetch(base + 'verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Origin: origin },
          body: JSON.stringify({ token }),
        });
      assert.equal(
        (
          await fetch(base + 'verify-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Origin: origin },
            body: JSON.stringify({ token: randomBytes(32).toString('hex') }),
          })
        ).status,
        400,
      );
      const expiredToken = randomBytes(32).toString('hex');
      await pool.query(
        'INSERT INTO email_verification_tokens(token_hash,parent_id,expires_at) VALUES (?,?,DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 1 MINUTE))',
        [
          createHash('sha256').update(expiredToken).digest('hex'),
          registeredRows[0].parent_id,
        ],
      );
      assert.equal(
        (
          await fetch(base + 'verify-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Origin: origin },
            body: JSON.stringify({ token: expiredToken }),
          })
        ).status,
        400,
      );
      assert.equal((await verify()).status, 204);
      assert.equal((await verify()).status, 400);
      const verifiedLogin = await fetch(base + 'login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: origin },
        body: JSON.stringify({
          email: registeredEmail,
          password: 'valid-pass-123',
        }),
      });
      assert.equal(verifiedLogin.status, 200);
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
      await new Promise((resolve) => smtp.close(resolve));
    }
  },
);
