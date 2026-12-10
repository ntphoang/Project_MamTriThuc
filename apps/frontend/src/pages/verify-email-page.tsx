import { useEffect, useRef, useState } from 'react';
import { Link, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../features/auth/auth-context';
import { tokens } from '../design-system/tokens';

export default function VerifyEmailPage() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const { verifyEmail } = useAuth();
  const attempt = useRef<{ token: string; promise: Promise<void> } | null>(
    null,
  );
  const [message, setMessage] = useState('Đang xác thực email…');
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    let isCurrent = true;
    if (typeof token !== 'string' || !token) {
      setMessage('Liên kết xác thực không hợp lệ.');
      setIsLoading(false);
      return;
    }
    if (attempt.current?.token !== token)
      attempt.current = { token, promise: verifyEmail(token) };
    void attempt.current.promise
      .then(() => {
        if (isCurrent)
          setMessage('Email đã được xác thực. Cậu có thể đăng nhập.');
      })
      .catch((error: unknown) => {
        if (isCurrent)
          setMessage(
            error instanceof Error
              ? error.message
              : 'Chưa xác thực được email.',
          );
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [token, verifyEmail]);
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: tokens.colors.background,
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <View
        style={{
          alignSelf: 'center',
          width: '100%',
          maxWidth: 393,
          padding: 24,
          borderRadius: 24,
          backgroundColor: tokens.colors.surface,
          gap: 16,
        }}
      >
        <Text
          accessibilityRole="header"
          style={{ fontSize: 24, fontWeight: '700', color: tokens.colors.text }}
        >
          Xác thực email
        </Text>
        {isLoading && (
          <ActivityIndicator accessibilityLabel="Đang xác thực email" />
        )}
        <Text
          accessibilityRole="alert"
          style={{ color: tokens.colors.text, lineHeight: 22 }}
        >
          {message}
        </Text>
        {!isLoading && (
          <Link href="/" asChild>
            <Pressable accessibilityRole="button">
              <Text style={{ color: tokens.colors.primary, fontWeight: '600' }}>
                Về trang đăng nhập
              </Text>
            </Pressable>
          </Link>
        )}
      </View>
    </SafeAreaView>
  );
}
