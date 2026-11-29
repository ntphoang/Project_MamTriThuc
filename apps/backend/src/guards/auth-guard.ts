import type { IncomingMessage, ServerResponse } from 'node:http';
import { sendUnauthorized } from '../errors/http-error.js';
import { getSupabaseUser } from '../integrations/supabase-auth.js';

export function getBearerToken(request: IncomingMessage) {
  const authorization = request.headers.authorization;
  return authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : undefined;
}

export async function requireAuthenticatedParent(
  request: IncomingMessage,
  response: ServerResponse,
) {
  const accessToken = getBearerToken(request);
  if (!accessToken) {
    sendUnauthorized(response);
    return null;
  }
  const parent = await getSupabaseUser(accessToken);
  if (!parent) {
    sendUnauthorized(response);
    return null;
  }
  return parent;
}
