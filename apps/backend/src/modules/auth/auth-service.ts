import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import { AppError } from '../../http/app-error.ts';
import { createAccessToken, verifyAccessToken } from './jwt-service.ts';
import { hashPassword, verifyPassword } from './password-service.ts';
import {
  createSession,
  createParentWithSession,
  findParent,
  getSession,
  revokeSession,
  rotateSession,
} from './auth-repository.ts';

const dummyHash = hashPassword(randomBytes(32).toString('hex'));
const hashToken = (value: string) =>
  createHash('sha256').update(value).digest('hex');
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
  const parentId = randomUUID();
  const sessionId = randomUUID();
  const refreshToken = newRefreshToken(sessionId);
  const [passwordHash, accessToken] = await Promise.all([
    hashPassword(password),
    createAccessToken(parentId, sessionId),
  ]);
  try {
    await createParentWithSession(
      parentId,
      email,
      passwordHash,
      sessionId,
      hashToken(refreshToken),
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
  return { accessToken, refreshToken };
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
  const sessionId = randomUUID();
  const refreshToken = newRefreshToken(sessionId);
  const accessToken = await createAccessToken(parent.parent_id, sessionId);
  await createSession(sessionId, parent.parent_id, hashToken(refreshToken));
  return { accessToken, refreshToken };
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
    session.expires_at.getTime() <= Date.now()
  )
    throw invalidSession();
  return claims;
}
export async function logout(sessionId: string) {
  await revokeSession(sessionId);
}
