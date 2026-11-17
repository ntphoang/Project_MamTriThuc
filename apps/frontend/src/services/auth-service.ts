import type { AuthError, Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';
import { supabaseClient } from './supabase-client';

export class AuthConfigurationError extends Error {
  constructor() {
    super('Supabase Auth chưa được cấu hình cho môi trường này.');
  }
}

export type AuthFailureCode =
  'configuration' | 'credentials' | 'network' | 'recovery' | 'email_in_use' | 'unknown';

export class AuthServiceError extends Error {
  constructor(
    public readonly code: AuthFailureCode,
    message: string,
  ) {
    super(message);
  }
}

function requireClient() {
  if (!supabaseClient) throw new AuthConfigurationError();
  return supabaseClient;
}

export function getAuthRedirectUrl(path: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `${window.location.origin}${path}`;
  }
  return Linking.createURL(path);
}
function mapAuthError(error: AuthError | Error): AuthServiceError {
  if (error instanceof AuthConfigurationError)
    return new AuthServiceError('configuration', error.message);
  const message = error.message.toLowerCase();
  if (message.includes('invalid login credentials'))
    return new AuthServiceError('credentials', 'Email hoặc mật khẩu chưa đúng.');
  if (message.includes('already registered') || message.includes('user already registered'))
    return new AuthServiceError('email_in_use', 'Email này đã được đăng ký.');
  if (message.includes('network') || message.includes('fetch'))
    return new AuthServiceError('network', 'Không thể kết nối. Vui lòng kiểm tra mạng và thử lại.');
  if (message.includes('redirect') || message.includes('site url'))
    return new AuthServiceError(
      'configuration',
      'Redirect URL chưa được cho phép trong Supabase. Hãy thêm URL hiện tại vào Auth → URL Configuration.',
    );
  if (message.includes('sending confirmation') || message.includes('smtp'))
    return new AuthServiceError(
      'network',
      'Supabase chưa gửi được email xác thực. Hãy kiểm tra SMTP và Email Templates trong Dashboard.',
    );
  if (message.includes('expired') || message.includes('recovery'))
    return new AuthServiceError('recovery', 'Liên kết đặt lại mật khẩu không còn hiệu lực.');
  return new AuthServiceError('unknown', 'Không thể hoàn tất yêu cầu. Vui lòng thử lại.');
}

export async function registerParent(email: string, password: string) {
  try {
    const { data, error } = await requireClient().auth.signUp({
      email,
      password,
      options: { emailRedirectTo: getAuthRedirectUrl('/auth/verify-email') },
    });
    if (error) throw error;
    return {
      session: data.session,
      message: data.session ? undefined : 'Hãy kiểm tra email để xác nhận tài khoản.',
    };
  } catch (error) {
    throw mapAuthError(error as AuthError | Error);
  }
}
export async function loginParent(email: string, password: string) {
  try {
    const { data, error } = await requireClient().auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.session;
  } catch (error) {
    throw mapAuthError(error as AuthError | Error);
  }
}

export async function loginWithGoogle() {
  try {
    const { data, error } = await requireClient().auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getAuthRedirectUrl('/auth/account'),
        skipBrowserRedirect: Platform.OS !== 'web',
      },
    });
    if (error) throw error;
    if (Platform.OS !== 'web' && data.url) await Linking.openURL(data.url);
  } catch (error) {
    throw mapAuthError(error as AuthError | Error);
  }
}
export async function requestPasswordReset(email: string, redirectTo: string) {
  try {
    const { error } = await requireClient().auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
  } catch (error) {
    throw mapAuthError(error as AuthError | Error);
  }
}
export async function logoutParent() {
  try {
    const { error } = await requireClient().auth.signOut();
    if (error) throw error;
  } catch (error) {
    throw mapAuthError(error as AuthError | Error);
  }
}
export async function getCurrentSession(): Promise<Session | null> {
  if (!supabaseClient) return null;
  const { data } = await supabaseClient.auth.getSession();
  return data.session;
}

export async function resendVerification(email: string) {
  try {
    const { error } = await requireClient().auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: getAuthRedirectUrl('/auth/verify-email') },
    });
    if (error) throw error;
  } catch (error) {
    throw mapAuthError(error as AuthError | Error);
  }
}

export async function updateParentPassword(password: string) {
  try {
    const { error } = await requireClient().auth.updateUser({ password });
    if (error) throw error;
  } catch (error) {
    throw mapAuthError(error as AuthError | Error);
  }
}

export const isGoogleSignInEnabled = Boolean(supabaseClient);
