import { Redirect } from 'expo-router';
import { LoadingState } from '../src/design-system/components';
import { useAuthSessionContext } from '../src/features/auth/auth-session-provider';

export default function IndexRoute() {
  const { session, isLoading } = useAuthSessionContext();
  if (isLoading) return <LoadingState label="Đang kiểm tra phiên đăng nhập" />;
  return <Redirect href={session ? '/learn/home' : '/auth/login'} />;
}
