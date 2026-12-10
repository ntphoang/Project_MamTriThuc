import { getDatabasePool } from '../../database/database-pool.ts';
export interface ParentRow {
  parent_id: string;
  email: string;
  password_hash: string | null;
  email_verified_at: Date | null;
  email_verification_required: number;
}
export interface SessionRow {
  session_id: string;
  parent_id: string;
  refresh_token_hash: string;
  expires_at: Date;
  is_active: number;
  revoked_at: Date | null;
}
export async function findParent(
  email: string,
): Promise<ParentRow | undefined> {
  const rows = await getDatabasePool().query(
    'SELECT parent_id, email, password_hash, email_verified_at, email_verification_required FROM parents WHERE email = ?',
    [email],
  );
  return rows[0];
}
export async function createSession(
  sessionId: string,
  parentId: string,
  hash: string,
) {
  await getDatabasePool().query(
    'INSERT INTO auth_sessions (session_id,parent_id,refresh_token_hash,expires_at) VALUES (?,?,?,DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 7 DAY))',
    [sessionId, parentId, hash],
  );
}
export async function createParentWithVerification(
  parentId: string,
  email: string,
  passwordHash: string,
  tokenHash: string,
) {
  const connection = await getDatabasePool().getConnection();
  try {
    await connection.beginTransaction();
    await connection.query(
      'INSERT INTO parents(parent_id,email,password_hash,email_verification_required) VALUES (?,?,?,TRUE)',
      [parentId, email, passwordHash],
    );
    await connection.query(
      'INSERT INTO email_verification_tokens(token_hash,parent_id,expires_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 30 MINUTE))',
      [tokenHash, parentId],
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
export async function createVerificationToken(
  parentId: string,
  tokenHash: string,
) {
  await getDatabasePool().query(
    'INSERT INTO email_verification_tokens(token_hash,parent_id,expires_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 30 MINUTE))',
    [tokenHash, parentId],
  );
}
export async function verifyEmailToken(tokenHash: string): Promise<boolean> {
  const connection = await getDatabasePool().getConnection();
  try {
    await connection.beginTransaction();
    const rows = await connection.query(
      'SELECT parent_id, (expires_at > UTC_TIMESTAMP(3)) AS is_active FROM email_verification_tokens WHERE token_hash=? FOR UPDATE',
      [tokenHash],
    );
    const token: { parent_id: string; is_active: number } | undefined = rows[0];
    if (!token || !token.is_active) {
      await connection.rollback();
      return false;
    }
    const result = await connection.query(
      'UPDATE parents SET email_verified_at=UTC_TIMESTAMP(3) WHERE parent_id=? AND email_verification_required=TRUE AND email_verified_at IS NULL',
      [token.parent_id],
    );
    if (Number(result.affectedRows) !== 1) {
      await connection.rollback();
      return false;
    }
    await connection.query(
      'DELETE FROM email_verification_tokens WHERE parent_id=?',
      [token.parent_id],
    );
    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
export async function getSession(
  sessionId: string,
): Promise<SessionRow | undefined> {
  const rows = await getDatabasePool().query(
    'SELECT *, (expires_at > UTC_TIMESTAMP(3)) AS is_active FROM auth_sessions WHERE session_id = ?',
    [sessionId],
  );
  return rows[0];
}
export async function revokeSession(sessionId: string) {
  await getDatabasePool().query(
    'UPDATE auth_sessions SET revoked_at=UTC_TIMESTAMP(3) WHERE session_id=?',
    [sessionId],
  );
}
export async function rotateSession(
  sessionId: string,
  oldHash: string,
  newHash: string,
  retryHashes: string[],
) {
  const connection = await getDatabasePool().getConnection();
  try {
    await connection.beginTransaction();
    const rows = await connection.query(
      'SELECT *, (expires_at > UTC_TIMESTAMP(3)) AS is_active FROM auth_sessions WHERE session_id=? FOR UPDATE',
      [sessionId],
    );
    const session: SessionRow | undefined = rows[0];
    if (!session || session.revoked_at || !session.is_active) {
      await connection.rollback();
      return { status: 'invalid' as const };
    }
    if (session.refresh_token_hash === oldHash) {
      await connection.query(
        'UPDATE auth_sessions SET refresh_token_hash=? WHERE session_id=?',
        [newHash, sessionId],
      );
      await connection.commit();
      return { status: 'rotated' as const, parentId: session.parent_id };
    }
    const retryIndex = retryHashes.indexOf(session.refresh_token_hash);
    if (retryIndex !== -1) {
      await connection.commit();
      return {
        status: 'grace' as const,
        parentId: session.parent_id,
        retryIndex,
      };
    }
    {
      await connection.query(
        'UPDATE auth_sessions SET revoked_at=UTC_TIMESTAMP(3) WHERE session_id=?',
        [sessionId],
      );
      await connection.commit();
      return { status: 'invalid' as const };
    }
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
