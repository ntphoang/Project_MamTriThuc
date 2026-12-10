import { readFile } from 'node:fs/promises';
import mariadb from 'mariadb';

const user = process.env.DB_MIGRATION_USER;
const password = process.env.DB_MIGRATION_PASSWORD;
if (!user || !password)
  throw new Error(
    'Set DB_MIGRATION_USER and DB_MIGRATION_PASSWORD in apps/backend/.env',
  );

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
    new URL('./migrations/004-google-auth.sql', import.meta.url),
    'utf8',
  );
  const statements = sql
    .split(';')
    .map((statement) => statement.trim())
    .filter((statement) => statement && !/^USE\s+/i.test(statement));
  if (statements.length !== 1)
    throw new Error('Unexpected migration file structure');
  await connection.query(statements[0]);
  console.log('Google auth migration applied.');
} finally {
  await connection.end();
}
