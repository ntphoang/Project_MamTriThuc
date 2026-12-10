import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { AppError } from '../../http/app-error.ts';
import { environment } from '../../config/environment.ts';
import { createAccessToken, verifyAccessToken } from './jwt-service.ts';
import { hashPassword, verifyPassword } from './password-service.ts';
import {
  createSession,
  createParentWithVerification,
  createVerificationToken,
  createPasswordReset,
  resetPassword as resetPasswordToken,
  verifyEmailToken,
  findParent,
  getSession,
  revokeSession,
  rotateSession,
  signInWithGoogle,
} from './auth-repository.ts';
import {
  requireMailConfiguration,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from './verification-mailer.ts';

const dummyHash = hashPassword(randomBytes(32).toString('hex'));
const hashToken = (value: string) =>
  createHash('sha256').update(value).digest('hex');
const googleClient = new OAuth2Client();
export function invalidSession() {
  return new AppError(
    401,
    'INVALID_SESSION',
    'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.',
  );
}
function newRefreshToken(sessionId: string) {
  return sessionId + '.' + randomBytes(32).toString('hex');
}
export async function register(email: string, password: string) {
  requireMailConfiguration();
  const parentId = randomUUID();
  const verificationToken = randomBytes(32).toString('hex');
  const passwordHash = await hashPassword(password);
  try {
    await createParentWithVerification(
      parentId,
      email,
      passwordHash,
      hashToken(verificationToken),
    );
  } catch (error) {
    if ((error as { code?: string })?.code === 'ER_DUP_ENTRY')
      throw new AppError(
        409,
        'EMAIL_ALREADY_REGISTERED',
        'Email này đã có tài khoản. Cậu đăng nhập nhé.',
      );
    throw error;
  }
  await sendVerificationEmail(email, verificationToken);
}
export async function resendVerification(email: string) {
  requireMailConfiguration();
  const parent = await findParent(email);
  if (
    !parent ||
    !parent.email_verification_required ||
    parent.email_verified_at
  )
    return;
  const token = randomBytes(32).toString('hex');
  await createVerificationToken(parent.parent_id, hashToken(token));
  try {
    await sendVerificationEmail(email, token);
  } catch {
    // Keep the same public response whether an account exists or delivery fails.
    console.warn(JSON.stringify({ event: 'verification_mail_failed' }));
  }
}
export async function verifyRegistrationEmail(token: string) {
  if (
    !/^[a-f0-9]{64}$/.test(token) ||
    !(await verifyEmailToken(hashToken(token)))
  )
    throw new AppError(
      400,
      'INVALID_VERIFICATION',
      'Liên kết xác thực không hợp lệ hoặc đã hết hạn.',
    );
}
export async function requestPasswordReset(email: string) {
  const parent = await findParent(email);
  if (!parent || !parent.email_verified_at || !parent.password_hash) return;
  const token = randomBytes(32).toString('hex');
  await createPasswordReset(parent.parent_id, hashToken(token));
  try {
    await sendPasswordResetEmail(email, token);
  } catch {
    console.warn(JSON.stringify({ event: 'password_reset_mail_failed' }));
  }
}
export async function resetPassword(token: string, password: string) {
  if (!/^[a-f0-9]{64}$/.test(token))
    throw new AppError(
      400,
      'INVALID_RESET',
      'Liên kết đặt lại không hợp lệ hoặc đã hết hạn.',
    );
  const passwordHash = await hashPassword(password);
  if (!(await resetPasswordToken(hashToken(token), passwordHash)))
    throw new AppError(
      400,
      'INVALID_RESET',
      'Liên kết đặt lại không hợp lệ hoặc đã hết hạn.',
    );
}
export async function login(email: string, password: string) {
  const parent = await findParent(email);
  const isValid = await verifyPassword(
    password,
    parent?.password_hash ?? (await dummyHash),
  );
  if (!parent || !parent.password_hash || !isValid)
    throw new AppError(
      401,
      'INVALID_CREDENTIALS',
      'Email hoặc mật khẩu chưa đúng.',
    );
  if (parent.email_verification_required && !parent.email_verified_at)
    throw new AppError(
      403,
      'EMAIL_NOT_VERIFIED',
      'Cậu cần xác thực email trước khi đăng nhập.',
    );
  const sessionId = randomUUID();
  const refreshToken = newRefreshToken(sessionId);
  const accessToken = await createAccessToken(parent.parent_id, sessionId);
  await createSession(sessionId, parent.parent_id, hashToken(refreshToken));
  return { accessToken, refreshToken };
}
export async function loginWithGoogle(idToken: string, nonce: string) {
  const audiences = environment.googleClientIds;
  if (audiences.length === 0)
    throw new AppError(
      503,
      'GOOGLE_LOGIN_UNAVAILABLE',
      'Đăng nhập Google chưa được cấu hình.',
    );
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: audiences,
    });
    const claims = ticket.getPayload();
    if (
      !claims?.sub ||
      !claims.email ||
      claims.email_verified !== true ||
      !nonce ||
      claims.nonce !== nonce ||
      !audiences.includes(claims.aud)
    )
      throw new Error('Missing verified Google identity claims');
    return await signInWithGoogle(claims.sub, claims.email.toLowerCase());
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.warn(JSON.stringify({ event: 'google_signin_rejected' }));
    throw new AppError(
      401,
      'INVALID_GOOGLE_CREDENTIAL',
      'Không xác minh được tài khoản Google. Cậu thử lại nhé.',
    );
  }
}
export async function refresh(token: string) {
  if (!/^[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(token)) throw invalidSession();
  const sessionId = token.split('.')[0];
  const makeNextToken = (second: number) =>
    sessionId +
    '.' +
    createHmac('sha256', process.env.JWT_SECRET!)
      .update('refresh:' + second + ':' + token)
      .digest('hex');
  const now = Math.floor(Date.now() / 1000);
  const candidates = Array.from({ length: 11 }, (_, index) =>
    makeNextToken(now - index),
  );
  const result = await rotateSession(
    sessionId,
    hashToken(token),
    hashToken(candidates[0]),
    candidates.map(hashToken),
  );
  if (result.status === 'invalid') throw invalidSession();
  const nextToken =
    result.status === 'grace' ? candidates[result.retryIndex] : candidates[0];
  const accessToken = await createAccessToken(result.parentId, sessionId);
  return { accessToken, refreshToken: nextToken };
}
export async function authenticate(header: string | undefined) {
  const match = /^Bearer ([^ ]+)$/.exec(header ?? '');
  if (!match) throw invalidSession();
  const claims = await verifyAccessToken(match[1]);
  const session = await getSession(claims.sessionId);
  if (
    !session ||
    session.parent_id !== claims.parentId ||
    session.revoked_at ||
    !session.is_active
  )
    throw invalidSession();
  return claims;
}
export async function authenticateRefreshSession(token: string) {
  if (!/^[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(token)) throw invalidSession();
  const [sessionId] = token.split('.');
  const session = await getSession(sessionId);
  if (
    !session ||
    session.revoked_at ||
    !session.is_active ||
    session.refresh_token_hash !== hashToken(token)
  )
    throw invalidSession();
}
export async function logout(sessionId: string) {
  await revokeSession(sessionId);
}
