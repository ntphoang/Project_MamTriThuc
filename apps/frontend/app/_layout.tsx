import { Stack } from 'expo-router';
import { AuthSessionProvider } from '../src/features/auth/auth-session-provider';

export default function RootLayout() {
  return (
    <AuthSessionProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AuthSessionProvider>
  );
}
