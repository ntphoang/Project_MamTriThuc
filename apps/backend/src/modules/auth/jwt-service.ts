import { SignJWT, jwtVerify } from 'jose';
import { AppError } from '../../http/app-error.ts';

const issuer = 'mam-tri-thuc-api';
const audience = 'mam-tri-thuc-client';

function getSigningKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET must contain at least 32 bytes');
  }
  return new TextEncoder().encode(secret);
}

export async function createAccessToken(parentId: string, sessionId: string) {
  return new SignJWT({ sessionId })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(parentId)
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(getSigningKey());
}

export async function verifyAccessToken(token: string) {
  const key = getSigningKey();
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
      issuer,
      audience,
      requiredClaims: ['sub', 'iat', 'exp', 'sessionId'],
    });
    if (!payload.sub || typeof payload.sessionId !== 'string') {
      throw new Error('Invalid claims');
    }
    return { parentId: payload.sub, sessionId: payload.sessionId };
  } catch {
    throw new AppError(
      401,
      'INVALID_TOKEN',
      'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.',
    );
  }
}
