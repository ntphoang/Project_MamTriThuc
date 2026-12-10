import { readFile } from 'node:fs/promises';
import mariadb from 'mariadb';

const user = process.env.DB_MIGRATION_USER;
const password = process.env.DB_MIGRATION_PASSWORD;
if (!user || !password) {
  throw new Error(
    'Set DB_MIGRATION_USER and DB_MIGRATION_PASSWORD in apps/backend/.env',
  );
}
const connection = await mariadb.createConnection({
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  database: process.env.DB_NAME ?? 'mam_tri_thuc',
  user,
  password,
  connectTimeout: 5000,
});
try {
  const sql = await readFile(
    new URL('./migrations/002-email-verification.sql', import.meta.url),
    'utf8',
  );
  const statements = sql
    .split(';')
    .map((value) => value.trim())
    .filter(Boolean);
  if (statements.length !== 3)
    throw new Error('Unexpected migration file structure');
  const columns = await connection.query(
    "SELECT COUNT(*) AS count FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='parents' AND column_name='email_verification_required'",
  );
  if (!Number(columns[0].count)) await connection.query(statements[1]);
  await connection.query(statements[2]);
  console.log('Email verification migration applied.');
} finally {
  await connection.end();
}
