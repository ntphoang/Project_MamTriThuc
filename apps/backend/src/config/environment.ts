import { env } from 'node:process';

function readPort(name: string, fallback: number): number {
  const value = Number(env[name] ?? fallback);
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`${name} must be an integer from 1 to 65535`);
  }
  return value;
}

export const environment = {
  host: env.HOST ?? '127.0.0.1',
  port: readPort('PORT', 3636),
  webOrigin: env.WEB_ORIGIN ?? 'http://localhost:8081',
  signupEnabled:
    env.SIGNUP_ENABLED === 'true' &&
    env.NODE_ENV?.toLowerCase() !== 'production',
  googleClientIds: (env.GOOGLE_OAUTH_CLIENT_IDS ?? '')
    .split(',')
    .map((clientId) => clientId.trim())
    .filter(Boolean),
  mail:
    env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD && env.SMTP_FROM
      ? {
          host: env.SMTP_HOST,
          port: readPort('SMTP_PORT', 587),
          user: env.SMTP_USER,
          password: env.SMTP_PASSWORD,
          from: env.SMTP_FROM,
        }
      : undefined,
  database: {
    host: env.DB_HOST ?? '127.0.0.1',
    port: readPort('DB_PORT', 3306),
    database: env.DB_NAME ?? 'mam_tri_thuc',
    user: env.DB_USER ?? 'mam_tri_thuc_app',
    password: env.DB_PASSWORD,
    connectionLimit: 5,
    connectTimeout: 3000,
    acquireTimeout: 4000,
    timezone: 'Z',
  },
};
