import mariadb from 'mariadb';
import { environment } from '../config/environment.ts';

// Create on first use so liveness does not depend on database availability.
let pool: ReturnType<typeof mariadb.createPool> | undefined;

export function getDatabasePool() {
  if (!environment.database.password) {
    throw new Error('DB_PASSWORD must be configured');
  }
  pool ??= mariadb.createPool(environment.database);
  return pool;
}

export async function closeDatabasePool() {
  await pool?.end();
}
