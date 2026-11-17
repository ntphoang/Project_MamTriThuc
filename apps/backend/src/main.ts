import { createServer } from 'node:http';
import { requireAuthenticatedParent } from './guards/auth-guard.js';

const port = Number(process.env.PORT ?? 3000);

const server = createServer(async (request, response) => {
  if (request.method === 'GET' && request.url === '/health') {
    response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (request.method === 'GET' && request.url === '/v1/auth/me') {
    const parent = await requireAuthenticatedParent(request, response);
    if (!parent) return;
    response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ user: parent }));
    return;
  }

  response.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify({ status: 'not_found' }));
});

server.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});
