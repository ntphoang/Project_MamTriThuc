import { getDatabasePool } from '../../database/database-pool.ts';

export async function checkDatabase(): Promise<void> {
  await getDatabasePool().query('SELECT 1');
}
