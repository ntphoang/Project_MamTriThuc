import type { IncomingMessage, ServerResponse } from 'node:http';
import type { CreateChildProfileRequest } from '@mam-tri-thuc/contracts';
import { ChildProfileRepository } from '../repositories/child-profile-repository.js';
import { ChildProfileService } from '../services/child-profile-service.js';

function sendJson(response: ServerResponse, status: number, data: unknown) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

export class ChildProfileController {
  async handle(
    request: IncomingMessage,
    response: ServerResponse,
    parent: { userId: string },
    accessToken: string,
  ) {
    if (request.url !== '/v1/children')
      return sendJson(response, 404, { error: { code: 'not_found' } });
    const service = new ChildProfileService(new ChildProfileRepository(accessToken));
    try {
      if (request.method === 'GET')
        return sendJson(response, 200, { profiles: await service.list(parent.userId) });
      if (request.method === 'POST') {
        const chunks: Buffer[] = [];
        for await (const chunk of request) chunks.push(Buffer.from(chunk));
        const input = JSON.parse(
          Buffer.concat(chunks).toString('utf8'),
        ) as CreateChildProfileRequest;
        return sendJson(response, 201, { profile: await service.create(parent.userId, input) });
      }
      return sendJson(response, 405, { error: { code: 'method_not_allowed' } });
    } catch {
      return sendJson(response, 400, { error: { code: 'child_profile_request_failed' } });
    }
  }
}
