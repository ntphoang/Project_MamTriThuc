import type { IncomingMessage, ServerResponse } from 'node:http';
import { environment } from '../../config/environment.ts';
import { AppError } from '../../http/app-error.ts';
import { readJsonBody } from '../../http/json-body.ts';
import {
  authenticate,
  authenticateRefreshSession,
  invalidSession,
  login,
  loginWithGoogle,
  logout,
  refresh,
  register,
  requestPasswordReset,
  resetPassword,
  resendVerification,
  verifyRegistrationEmail,
} from './auth-service.ts';

const attempts = new Map<string, { count: number; until: number }>();
const signupAttempts = new Map<string, { count: number; until: number }>();
const verificationAttempts = new Map<
  string,
  { count: number; until: number }
>();
const recoveryAttempts = new Map<string, { count: number; until: number }>();
function checkRecoveryRateLimit(request: IncomingMessage, email: string) {
  const now = Date.now();
  for (const [key, entry] of recoveryAttempts)
    if (entry.until <= now) recoveryAttempts.delete(key);
  for (const [key, max] of [
    ['ip:' + request.socket.remoteAddress, 10],
    ['email:' + email, 3],
  ] as const) {
    const current = recoveryAttempts.get(key) ?? {
      count: 0,
      until: now + 60 * 60000,
    };
    current.count++;
    recoveryAttempts.set(key, current);
    if (current.count > max || recoveryAttempts.size > 10000)
      throw new AppError(429, 'RATE_LIMITED', 'Cậu thử lại sau nhé.');
  }
}
function checkVerificationRateLimit(request: IncomingMessage) {
  const now = Date.now();
  for (const [key, entry] of verificationAttempts)
    if (entry.until <= now) verificationAttempts.delete(key);
  const key = request.socket.remoteAddress ?? 'unknown';
  const current = verificationAttempts.get(key) ?? {
    count: 0,
    until: now + 15 * 60000,
  };
  current.count++;
  verificationAttempts.set(key, current);
  if (current.count > 20 || verificationAttempts.size > 10000)
    throw new AppError(429, 'RATE_LIMITED', 'Cậu thử xác thực lại sau nhé.');
}
function checkRateLimit(request: IncomingMessage, email: string) {
  const now = Date.now();
  for (const [key, entry] of attempts)
    if (entry.until <= now) attempts.delete(key);
  for (const key of ['ip:' + request.socket.remoteAddress, 'email:' + email]) {
    const current = attempts.get(key) ?? { count: 0, until: now + 15 * 60000 };
    current.count++;
    attempts.set(key, current);
    if (current.count > 20 || attempts.size > 10000)
      throw new AppError(429, 'RATE_LIMITED', 'Cậu thử lại sau 15 phút nhé.');
  }
}
function checkSignupRateLimit(request: IncomingMessage, email: string) {
  const now = Date.now();
  for (const [key, entry] of signupAttempts)
    if (entry.until <= now) signupAttempts.delete(key);
  for (const [key, max] of [
    ['ip:' + request.socket.remoteAddress, 5],
    ['email:' + email, 3],
  ] as const) {
    const current = signupAttempts.get(key) ?? {
      count: 0,
      until: now + 60 * 60000,
    };
    current.count++;
    signupAttempts.set(key, current);
    if (current.count > max || signupAttempts.size > 10000)
      throw new AppError(429, 'RATE_LIMITED', 'Cậu thử đăng ký lại sau nhé.');
  }
}
function checkOrigin(request: IncomingMessage) {
  if (
    request.headers.origin &&
    request.headers.origin !== environment.webOrigin
  )
    throw new AppError(403, 'INVALID_ORIGIN', 'Nguồn yêu cầu không hợp lệ.');
  if (!request.headers.origin && request.headers.cookie)
    throw new AppError(403, 'INVALID_ORIGIN', 'Yêu cầu cookie cần Origin.');
}
function setRefreshCookie(
  response: ServerResponse,
  token: string,
  clear = false,
) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader(
    'Set-Cookie',
    'mtt_refresh=' +
      token +
      '; HttpOnly; SameSite=Strict; Path=/v1/auth; Max-Age=' +
      (clear ? '0' : '604800') +
      secure,
  );
}
function includeNativeRefreshToken(request: IncomingMessage) {
  return (
    request.headers['expo-platform'] === 'ios' ||
    request.headers['expo-platform'] === 'android'
  );
}
function sendSession(
  request: IncomingMessage,
  response: ServerResponse,
  result: { accessToken: string; refreshToken: string },
) {
  if (includeNativeRefreshToken(request)) {
    response.writeHead(200).end(
      JSON.stringify({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: 900,
      }),
    );
  } else {
    setRefreshCookie(response, result.refreshToken);
    response
      .writeHead(200)
      .end(JSON.stringify({ accessToken: result.accessToken, expiresIn: 900 }));
  }
}
export async function handleAuth(
  request: IncomingMessage,
  response: ServerResponse,
  path: string,
): Promise<boolean> {
  if (request.method === 'POST' && path === '/v1/auth/register') {
    if (!environment.signupEnabled)
      throw new AppError(404, 'NOT_FOUND', 'Đăng ký đang tạm đóng.');
    checkOrigin(request);
    const body = await readJsonBody(request);
    if (
      typeof body.email !== 'string' ||
      typeof body.password !== 'string' ||
      body.email.length > 254 ||
      body.password.length < 8 ||
      body.password.length > 256 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
    )
      throw new AppError(
        400,
        'INVALID_INPUT',
        'Email hoặc mật khẩu chưa đúng yêu cầu.',
      );
    const email = body.email.trim().toLowerCase();
    checkSignupRateLimit(request, email);
    await register(email, body.password);
    response.writeHead(202).end(
      JSON.stringify({
        message: 'Cậu kiểm tra email để xác thực tài khoản nhé.',
      }),
    );
    return true;
  }
  if (request.method === 'POST' && path === '/v1/auth/resend-verification') {
    if (!environment.signupEnabled)
      throw new AppError(404, 'NOT_FOUND', 'Đăng ký đang tạm đóng.');
    checkOrigin(request);
    const body = await readJsonBody(request);
    if (
      typeof body.email !== 'string' ||
      body.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
    )
      throw new AppError(400, 'INVALID_INPUT', 'Email không hợp lệ.');
    const email = body.email.trim().toLowerCase();
    checkSignupRateLimit(request, email);
    await resendVerification(email);
    response.writeHead(202).end(
      JSON.stringify({
        message: 'Nếu email đã đăng ký, cậu sẽ nhận được liên kết xác thực.',
      }),
    );
    return true;
  }
  if (request.method === 'POST' && path === '/v1/auth/verify-email') {
    checkOrigin(request);
    checkVerificationRateLimit(request);
    const body = await readJsonBody(request);
    if (typeof body.token !== 'string')
      throw new AppError(
        400,
        'INVALID_INPUT',
        'Liên kết xác thực không hợp lệ.',
      );
    await verifyRegistrationEmail(body.token);
    response.writeHead(204).end();
    return true;
  }
  if (request.method === 'POST' && path === '/v1/auth/forgot-password') {
    checkOrigin(request);
    const body = await readJsonBody(request);
    if (
      typeof body.email !== 'string' ||
      body.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
    )
      throw new AppError(400, 'INVALID_INPUT', 'Email chưa đúng định dạng.');
    const email = body.email.trim().toLowerCase();
    checkRecoveryRateLimit(request, email);
    await requestPasswordReset(email);
    response.writeHead(202).end(
      JSON.stringify({
        message:
          'Nếu email đã đăng ký, cậu sẽ nhận được hướng dẫn đặt lại mật khẩu.',
      }),
    );
    return true;
  }
  if (request.method === 'POST' && path === '/v1/auth/reset-password') {
    checkOrigin(request);
    checkVerificationRateLimit(request);
    const body = await readJsonBody(request);
    if (
      typeof body.token !== 'string' ||
      typeof body.password !== 'string' ||
      body.password.length < 8 ||
      body.password.length > 256
    )
      throw new AppError(
        400,
        'INVALID_INPUT',
        'Mật khẩu cần từ 8 đến 256 ký tự.',
      );
    await resetPassword(body.token, body.password);
    setRefreshCookie(response, '', true);
    response.writeHead(204).end();
    return true;
  }
  if (request.method === 'POST' && path === '/v1/auth/login') {
    checkOrigin(request);
    const body = await readJsonBody(request);
    if (
      typeof body.email !== 'string' ||
      typeof body.password !== 'string' ||
      body.email.length > 254 ||
      body.password.length < 1 ||
      body.password.length > 256 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
    )
      throw new AppError(
        400,
        'INVALID_INPUT',
        'Email hoặc mật khẩu không hợp lệ.',
      );
    const email = body.email.trim().toLowerCase();
    checkRateLimit(request, email);
    const result = await login(email, body.password);
    sendSession(request, response, result);
    return true;
  }
  if (request.method === 'POST' && path === '/v1/auth/google') {
    checkOrigin(request);
    const body = await readJsonBody(request);
    if (
      typeof body.idToken !== 'string' ||
      body.idToken.length > 8192 ||
      typeof body.nonce !== 'string' ||
      body.nonce.length > 256
    )
      throw new AppError(400, 'INVALID_INPUT', 'Thông tin Google chưa hợp lệ.');
    checkGoogleRateLimit(request);
    const result = await loginWithGoogle(body.idToken, body.nonce);
    sendSession(request, response, result);
    return true;
  }
  if (request.method === 'POST' && path === '/v1/auth/refresh') {
    checkOrigin(request);
    const token = request.headers.authorization?.startsWith('Refresh ')
      ? request.headers.authorization.slice(8)
      : request.headers.cookie
          ?.split(';')
          .map((item) => item.trim())
          .find((item) => item.startsWith('mtt_refresh='))
          ?.slice(12);
    if (!token) throw invalidSession();
    try {
      const result = await refresh(token);
      if (/^Refresh /.test(request.headers.authorization ?? '')) {
        response
          .writeHead(200)
          .end(JSON.stringify({ ...result, expiresIn: 900 }));
      } else {
        sendSession(request, response, result);
      }
    } catch (error) {
      if (!includeNativeRefreshToken(request))
        setRefreshCookie(response, '', true);
      throw error;
    }
    return true;
  }
  if (
    (request.method === 'GET' && path === '/v1/auth/me') ||
    (request.method === 'POST' && path === '/v1/auth/logout')
  ) {
    const authorization = request.headers.authorization;
    if (request.method === 'POST' && authorization?.startsWith('Refresh ')) {
      await authenticateRefreshSession(authorization.slice(8));
      const sessionId = authorization.slice(8).split('.')[0];
      await logout(sessionId);
      response.writeHead(204).end();
      return true;
    }
    const claims = await authenticate(authorization);
    if (request.method === 'POST') {
      checkOrigin(request);
      await logout(claims.sessionId);
      if (!includeNativeRefreshToken(request))
        setRefreshCookie(response, '', true);
      response.writeHead(204).end();
    } else
      response
        .writeHead(200)
        .end(JSON.stringify({ parentId: claims.parentId }));
    return true;
  }
  return false;
}

function checkGoogleRateLimit(request: IncomingMessage) {
  const now = Date.now();
  const key = 'google:' + (request.socket.remoteAddress ?? 'unknown');
  const current = attempts.get(key);
  if (!current || current.until <= now) {
    attempts.set(key, { count: 1, until: now + 15 * 60000 });
    return;
  }
  current.count++;
  if (current.count > 20 || attempts.size > 10000)
    throw new AppError(429, 'RATE_LIMITED', 'Cậu thử lại sau nhé.');
}
