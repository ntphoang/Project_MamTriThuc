import type { ServerResponse } from 'node:http';

export function sendUnauthorized(response: ServerResponse) {
  response.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify({ error: { code: 'unauthorized', message: 'Unauthorized' } }));
}
