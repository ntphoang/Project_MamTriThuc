import type { IncomingMessage, ServerResponse } from 'node:http';
import { environment } from '../config/environment.ts';
import { AppError } from './app-error.ts';
import { withExceptionHandler } from './exception-handler.ts';
import { handleAuth } from '../modules/auth/auth-controller.ts';
import {
  getHealth,
  getReadiness,
} from '../modules/health/health-controller.ts';

async function routeRequest(
  request: IncomingMessage,
  response: ServerResponse,
) {
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Vary', 'Origin');
  if (request.headers.origin === environment.webOrigin) {
    response.setHeader('Access-Control-Allow-Origin', environment.webOrigin);
    response.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (request.method === 'OPTIONS') {
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, Expo-Platform',
    );
    response.writeHead(204).end();
    return;
  }
  const path = new URL(request.url ?? '/', 'http://localhost').pathname;
  if (await handleAuth(request, response, path)) return;
  if (request.method === 'GET' && path === '/health')
    return getHealth(response);
  if (request.method === 'GET' && path === '/ready')
    return getReadiness(response);
  throw new AppError(404, 'NOT_FOUND', 'Endpoint not found');
}

export const handleRequest = withExceptionHandler(routeRequest);
