type SupabaseUserResponse = { id?: string; email?: string };

export async function getSupabaseUser(accessToken: string) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) return null;
  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) return null;
    const user = (await response.json()) as SupabaseUserResponse;
    return user.id ? { userId: user.id, email: user.email } : null;
  } catch {
    return null;
  }
}
