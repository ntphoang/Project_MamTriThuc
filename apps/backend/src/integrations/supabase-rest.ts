type SupabaseErrorBody = { code?: string; message?: string; details?: string };

export class SupabaseRestError extends Error {
  constructor(
    readonly status: number,
    readonly body: SupabaseErrorBody,
  ) {
    super(body.message ?? `Supabase request failed with status ${status}.`);
  }
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error('Supabase backend configuration is missing.');
  return { url: url.replace(/\/$/, ''), anonKey };
}

export async function supabaseRestRequest<T>(
  path: string,
  options: RequestInit = {},
  accessToken?: string,
): Promise<T> {
  const { url, anonKey } = getSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken ?? anonKey}`,
      Accept: 'application/json',
      'Content-Profile': 'learning',
      'Accept-Profile': 'learning',
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  });
  const text = await response.text();
  if (!response.ok) {
    let body: SupabaseErrorBody = {};
    try {
      body = text ? (JSON.parse(text) as SupabaseErrorBody) : {};
    } catch {
      body = {};
    }
    throw new SupabaseRestError(response.status, body);
  }
  return (text ? JSON.parse(text) : undefined) as T;
}
