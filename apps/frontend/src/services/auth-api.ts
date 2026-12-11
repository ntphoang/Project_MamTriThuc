import type {
  LoginValues,
  RegistrationValues,
  ForgotPasswordValues,
} from '../features/auth/auth-schema';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
const origin = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3636';
interface TokenResponse {
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
}
class AuthRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
async function request(
  path: string,
  options: RequestInit = {},
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(origin + '/v1/auth/' + path, {
      ...options,
      headers: {
        ...options.headers,
        ...(Platform.OS !== 'web' ? { 'Expo-Platform': Platform.OS } : {}),
      },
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
    throw new AuthRequestError(message, response.status);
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
  const result = parseToken(
    await request('login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    }),
  );
  await saveNativeRefreshToken(result);
  return result;
}
export async function loginWithGoogle(idToken: string, nonce: string) {
  const result = parseToken(
    await request('google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken, nonce }),
    }),
  );
  await saveNativeRefreshToken(result);
  return result;
}
async function saveNativeRefreshToken(result: TokenResponse) {
  if (Platform.OS !== 'web' && result.refreshToken) {
    nativeRefreshToken = result.refreshToken;
    await SecureStore.setItemAsync('mtt_refresh', result.refreshToken);
  }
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
export async function forgotPassword(values: ForgotPasswordValues) {
  await request('forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
}
export async function resetPassword(token: string, password: string) {
  await request('reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password }),
  });
  if (Platform.OS !== 'web') {
    nativeRefreshToken = undefined;
    await SecureStore.deleteItemAsync('mtt_refresh');
  }
}
let pendingRefresh: Promise<TokenResponse> | undefined;
let nativeRefreshToken: string | undefined;
export function restoreSession() {
  pendingRefresh ??= (async () => {
    const refreshToken =
      Platform.OS === 'web'
        ? undefined
        : (nativeRefreshToken ??
          (await SecureStore.getItemAsync('mtt_refresh')) ??
          undefined);
    const parsed = parseToken(
      await request('refresh', {
        method: 'POST',
        headers: refreshToken
          ? { Authorization: 'Refresh ' + refreshToken }
          : {},
      }),
    );
    const body = parsed;
    if (Platform.OS !== 'web' && body.refreshToken) {
      nativeRefreshToken = body.refreshToken;
      await SecureStore.setItemAsync('mtt_refresh', body.refreshToken);
    }
    return parsed;
  })()
    .catch(async (error: unknown) => {
      if (
        Platform.OS !== 'web' &&
        error instanceof AuthRequestError &&
        error.status === 401
      ) {
        nativeRefreshToken = undefined;
        await SecureStore.deleteItemAsync('mtt_refresh');
      }
      throw error;
    })
    .finally(() => {
      pendingRefresh = undefined;
    });
  return pendingRefresh;
}
export async function logout(accessToken: string) {
  // Let an in-flight rotation finish before revoking the session and clearing its cookie.
  await pendingRefresh?.catch(() => undefined);
  const logoutWith = (token: string) =>
    request('logout', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
    });
  try {
    await logoutWith(accessToken);
  } catch (error) {
    if (!(error instanceof AuthRequestError) || error.status !== 401)
      throw error;
    try {
      const renewedSession = await restoreSession();
      await logoutWith(renewedSession.accessToken);
    } catch (retryError) {
      if (
        !(retryError instanceof AuthRequestError) ||
        retryError.status !== 401
      )
        throw retryError;
      // Both credentials were rejected; no server session remains to revoke.
    }
  }
  if (Platform.OS !== 'web') {
    nativeRefreshToken = undefined;
    await SecureStore.deleteItemAsync('mtt_refresh');
  }
}
