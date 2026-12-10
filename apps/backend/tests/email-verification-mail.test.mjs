import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { test } from 'node:test';

test('verification message is delivered through SMTP without exposing the secret', async () => {
  let message = '';
  const server = createServer((socket) => {
    socket.write('220 localhost ESMTP\r\n');
    let buffer = '';
    let isData = false;
    socket.on('data', (chunk) => {
      buffer += chunk.toString();
      while (buffer.includes('\r\n')) {
        const end = buffer.indexOf('\r\n');
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (isData) {
          if (line === '.') {
            isData = false;
            socket.write('250 queued\r\n');
          } else message += line + '\n';
        } else if (/^EHLO|^HELO/i.test(line))
          socket.write('250-localhost\r\n250 AUTH PLAIN\r\n');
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
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  process.env.SMTP_HOST = '127.0.0.1';
  process.env.SMTP_PORT = String(server.address().port);
  process.env.SMTP_USER = 'test';
  process.env.SMTP_PASSWORD = 'fake-secret';
  process.env.SMTP_FROM = 'sender@example.invalid';
  try {
    const { sendVerificationEmail } =
      await import('../dist/modules/auth/verification-mailer.js');
    await sendVerificationEmail('parent@example.invalid', 'a'.repeat(64));
    const decoded = message.replace(/=\n/g, '').replace(/=3D/g, '=');
    assert.match(decoded, /verify-email\?token=a{64}/);
    assert.doesNotMatch(message, /fake-secret/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
