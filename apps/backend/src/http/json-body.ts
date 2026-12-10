import type { IncomingMessage } from 'node:http';
import { AppError } from './app-error.ts';
export async function readJsonBody(
  request: IncomingMessage,
): Promise<Record<string, unknown>> {
  if (!request.headers['content-type']?.startsWith('application/json'))
    throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Cần gửi dữ liệu JSON.');
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 16384)
      throw new AppError(413, 'BODY_TOO_LARGE', 'Dữ liệu quá lớn.');
    chunks.push(Buffer.from(chunk));
  }
  try {
    const body: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!body || typeof body !== 'object' || Array.isArray(body))
      throw new Error();
    return body as Record<string, unknown>;
  } catch {
    throw new AppError(400, 'INVALID_JSON', 'Dữ liệu JSON không hợp lệ.');
  }
}
