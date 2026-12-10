import type { ServerResponse } from 'node:http';
import { isDatabaseReady } from './health-service.ts';

export function getHealth(response: ServerResponse) {
  response
    .writeHead(200)
    .end(JSON.stringify({ status: 'ok', service: 'mam-tri-thuc-api' }));
}

export async function getReadiness(response: ServerResponse) {
  const isReady = await isDatabaseReady();
  response
    .writeHead(isReady ? 200 : 503)
    .end(JSON.stringify({ status: isReady ? 'ready' : 'unavailable' }));
}
