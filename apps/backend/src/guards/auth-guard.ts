import type { IncomingMessage, ServerResponse } from 'node:http';
import { sendUnauthorized } from '../errors/http-error.js';
import { getSupabaseUser } from '../integrations/supabase-auth.js';

export async function requireAuthenticatedParent(
  request: IncomingMessage,
  response: ServerResponse,
) {
  const authorization = request.headers.authorization;
  const accessToken = authorization?.startsWith('Bearer ')
    ? authorization.slice(7).trim()
    : undefined;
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
