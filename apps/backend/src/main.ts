import { createServer } from 'node:http';
import { ChildProfileController } from './controllers/child-profile-controller.js';
import { LearningController } from './controllers/learning-controller.js';
import { getBearerToken, requireAuthenticatedParent } from './guards/auth-guard.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';
const corsOrigins = new Set(
  (
    process.env.CORS_ORIGINS ??
    process.env.CORS_ORIGIN ??
    'http://localhost:8081,http://127.0.0.1:8081'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
);
const childProfileController = new ChildProfileController();
const learningController = new LearningController();

const server = createServer(async (request, response) => {
  const requestOrigin = request.headers.origin;
  if (requestOrigin && corsOrigins.has(requestOrigin)) {
    response.setHeader('Access-Control-Allow-Origin', requestOrigin);
    response.setHeader('Vary', 'Origin');
    response.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  }

  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }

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

  if (request.url?.startsWith('/v1/children')) {
    if (request.url.includes('/progress') || request.url.includes('/lessons')) {
      const parent = await requireAuthenticatedParent(request, response);
      const accessToken = getBearerToken(request);
      if (!parent || !accessToken) return;
      await learningController.handle(request, response, accessToken);
      return;
    }
    const parent = await requireAuthenticatedParent(request, response);
    const accessToken = getBearerToken(request);
    if (!parent || !accessToken) return;
    await childProfileController.handle(request, response, parent, accessToken);
    return;
  }

  if (request.url?.startsWith('/v1/lessons/') || request.url?.startsWith('/v1/learning-sessions')) {
    const parent = await requireAuthenticatedParent(request, response);
    const accessToken = getBearerToken(request);
    if (!parent || !accessToken) return;
    await learningController.handle(request, response, accessToken);
    return;
  }

  response.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify({ status: 'not_found' }));
});

server.listen(port, host, () => {
  console.log(`Backend listening on ${host}:${port}`);
});
