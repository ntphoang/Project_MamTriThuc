import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { AppError } from './app-error.ts';

type RequestHandler = (
  request: IncomingMessage,
  response: ServerResponse,
) => void | Promise<void>;

export function withExceptionHandler(handler: RequestHandler): RequestHandler {
  return async (request, response) => {
    try {
      await handler(request, response);
    } catch (error: unknown) {
      const requestId = randomUUID();
      const isExpected =
        error instanceof AppError && error.status >= 400 && error.status < 500;
      // Error objects may include SQL or credentials: log only a correlation ID.
      if (!isExpected)
        console.error(JSON.stringify({ event: 'request_failed', requestId }));
      if (response.headersSent) {
        response.destroy();
        return;
      }
      response.setHeader('Content-Type', 'application/json; charset=utf-8');
      response.setHeader('Cache-Control', 'no-store');
      response.setHeader('X-Request-Id', requestId);
      response.writeHead(isExpected ? error.status : 500).end(
        JSON.stringify({
          error: {
            code: isExpected ? error.code : 'INTERNAL_ERROR',
            message: isExpected
              ? error.message
              : 'Đã có lỗi xảy ra. Vui lòng thử lại.',
            requestId,
          },
        }),
      );
    }
  };
}
