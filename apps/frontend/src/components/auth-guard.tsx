import { Redirect, Slot } from 'expo-router';
import type { ReactNode } from 'react';
import { LoadingState } from '../design-system/components';
import { useAuthSession } from '../hooks/use-auth-session';
import { isSupabaseConfigured } from '../services/supabase-client';

export function AuthGuard() {
  const { session, isLoading, hasSessionExpired } = useAuthSession();
  if (isLoading) return <LoadingState label="Đang kiểm tra phiên đăng nhập" />;
  if (hasSessionExpired) return <Redirect href="/auth/session-expired" />;
  if (!isSupabaseConfigured || !session) return <Redirect href="/auth/login" />;
  return <Slot />;
}
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, isLoading, hasSessionExpired } = useAuthSession();
  if (isLoading) return <LoadingState label="Đang kiểm tra phiên đăng nhập" />;
  if (hasSessionExpired) return <Redirect href="/auth/session-expired" />;
  if (!isSupabaseConfigured || !session) return <Redirect href="/auth/login" />;
  return <>{children}</>;
}
