import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Provider } from 'react-redux';
import { createAppStore } from '../src/store/store';
import '../global.css';
import { AuthProvider } from '../src/features/auth/auth-context';

export { default as ErrorBoundary } from '../src/pages/error-page';

export default function RootLayout() {
  const [store] = useState(createAppStore);
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AuthProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </AuthProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
