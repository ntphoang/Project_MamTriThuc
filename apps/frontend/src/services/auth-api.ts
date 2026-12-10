import type {
  LoginValues,
  RegistrationValues,
} from '../features/auth/auth-schema';
const origin = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3636';
interface TokenResponse {
  accessToken: string;
  expiresIn: number;
}
async function request(
  path: string,
  options: RequestInit = {},
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(origin + '/v1/auth/' + path, {
      ...options,
      credentials: 'include',
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new Error('Chưa kết nối được máy chủ. Cậu thử lại nhé.');
  }
  if (!response.ok) {
    let message = 'Chưa kết nối được máy chủ. Cậu thử lại nhé.';
    try {
      const body = await response.json();
      if (typeof body?.error?.message === 'string')
        message = body.error.message;
    } catch {
      /* Keep a readable message when a proxy returns non-JSON. */
    }
    throw new Error(message);
  }
  return response.status === 204 ? undefined : response.json();
}
function parseToken(body: unknown): TokenResponse {
  if (
    !body ||
    typeof body !== 'object' ||
    !('accessToken' in body) ||
    typeof body.accessToken !== 'string'
  )
    throw new Error('Máy chủ trả về phiên không hợp lệ.');
  return body as TokenResponse;
}
export async function login(values: LoginValues) {
  return parseToken(
    await request('login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    }),
  );
}
export async function register(values: RegistrationValues) {
  await request('register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: values.email, password: values.password }),
  });
}
export async function verifyEmail(token: string) {
  await request('verify-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
}
export async function resendVerification(email: string) {
  await request('resend-verification', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
}
let pendingRefresh: Promise<TokenResponse> | undefined;
export function restoreSession() {
  pendingRefresh ??= request('refresh', { method: 'POST' })
    .then(parseToken)
    .finally(() => {
      pendingRefresh = undefined;
    });
  return pendingRefresh;
}
export async function logout(accessToken: string) {
  // Let an in-flight rotation finish before revoking the session and clearing its cookie.
  await pendingRefresh?.catch(() => undefined);
  await request('logout', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + accessToken },
  });
}
