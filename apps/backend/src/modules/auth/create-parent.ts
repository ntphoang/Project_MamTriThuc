import { randomUUID } from 'node:crypto';
import {
  getDatabasePool,
  closeDatabasePool,
} from '../../database/database-pool.ts';
import { hashPassword } from './password-service.ts';

const email = process.env.PILOT_EMAIL?.trim().toLowerCase();
const password = process.env.PILOT_PASSWORD;
if (
  !email ||
  !email.includes('@') ||
  email.length > 254 ||
  !password ||
  password.length < 12 ||
  password.length > 256
) {
  throw new Error(
    'Set PILOT_EMAIL and PILOT_PASSWORD (12–256 characters) in backend .env',
  );
}
try {
  const hash = await hashPassword(password);
  await getDatabasePool().query(
    'INSERT INTO parents (parent_id,email,password_hash) VALUES (?,?,?)',
    [randomUUID(), email, hash],
  );
  console.info('Pilot account created');
} finally {
  await closeDatabasePool();
}
