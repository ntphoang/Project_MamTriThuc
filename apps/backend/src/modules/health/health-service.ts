import { checkDatabase } from './health-repository.ts';

export async function isDatabaseReady(): Promise<boolean> {
  try {
    await checkDatabase();
    return true;
  } catch {
    return false;
  }
}
