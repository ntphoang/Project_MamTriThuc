import type { IncomingMessage, ServerResponse } from 'node:http';
import type { SubmitAttemptRequest } from '@mam-tri-thuc/contracts';
import { SupabaseRestError } from '../integrations/supabase-rest.js';
import { LearningRepository } from '../repositories/learning-repository.js';
import { LearningService } from '../services/learning-service.js';

async function readBody<T>(request: IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  const text = Buffer.concat(chunks).toString('utf8');
  return (text ? JSON.parse(text) : {}) as T;
}

function sendJson(response: ServerResponse, status: number, data: unknown) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

export class LearningController {
  async handle(request: IncomingMessage, response: ServerResponse, accessToken: string) {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const service = new LearningService(new LearningRepository(accessToken));
    try {
      const lessons = url.pathname.match(/^\/v1\/children\/([^/]+)\/lessons$/);
      if (request.method === 'GET' && lessons)
        return sendJson(response, 200, await service.publishedLessons(lessons[1] ?? ''));

      const progress = url.pathname.match(/^\/v1\/children\/([^/]+)\/progress$/);
      if (request.method === 'GET' && progress)
        return sendJson(response, 200, await service.progress(progress[1] ?? ''));

      const lesson = url.pathname.match(/^\/v1\/lessons\/([^/]+)$/);
      const childId = url.searchParams.get('childId');
      if (request.method === 'GET' && lesson && childId)
        return sendJson(response, 200, await service.lesson(childId, lesson[1] ?? ''));

      if (request.method === 'POST' && url.pathname === '/v1/learning-sessions')
        return sendJson(response, 201, await service.start(await readBody(request)));

      const attempt = url.pathname.match(/^\/v1\/learning-sessions\/([^/]+)\/attempts$/);
      if (request.method === 'POST' && attempt)
        return sendJson(
          response,
          200,
          await service.attempt(attempt[1] ?? '', await readBody<SubmitAttemptRequest>(request)),
        );

      const complete = url.pathname.match(/^\/v1\/learning-sessions\/([^/]+)\/complete$/);
      if (request.method === 'POST' && complete)
        return sendJson(response, 200, await service.complete(complete[1] ?? ''));

      return sendJson(response, 404, { error: { code: 'not_found' } });
    } catch (error) {
      if (error instanceof SupabaseRestError) {
        if (error.status === 401 || error.status === 403)
          return sendJson(response, 401, { error: { code: 'authentication_required' } });
        return sendJson(response, error.status >= 500 ? 503 : 400, {
          error: { code: 'learning_request_failed' },
        });
      }
      const code = error instanceof Error ? error.message : '';
      if (code.startsWith('invalid_')) return sendJson(response, 400, { error: { code } });
      return sendJson(response, 400, { error: { code: 'learning_request_failed' } });
    }
  }
}
