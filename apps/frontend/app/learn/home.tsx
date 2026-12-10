import { Redirect } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useState } from 'react';
import { useAuth } from '../../src/features/auth/auth-context';

export default function LearnHome() {
  const { status, signOut } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [message, setMessage] = useState('');
  if (status === 'restoring')
    return <ActivityIndicator accessibilityLabel="Đang khôi phục phiên" />;
  if (status === 'anonymous') return <Redirect href="/" />;
  async function logout() {
    setIsLoggingOut(true);
    setMessage('');
    try {
      await signOut();
    } catch {
      setMessage('Chưa đăng xuất được. Cậu thử lại nhé.');
    } finally {
      setIsLoggingOut(false);
    }
  }
  return (
    <View className="flex-1 items-center justify-center bg-background p-6">
      <View className="w-full max-w-lg gap-5 rounded-3xl border border-border bg-surface p-6">
        <Text
          accessibilityRole="header"
          className="text-3xl font-bold text-text"
        >
          Mầm Tri Thức
        </Text>
        <Text className="text-xl text-primary">Trang chủ</Text>
        <Text className="text-base text-muted">
          Các bài học đang được chuẩn bị.
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isLoggingOut }}
          disabled={isLoggingOut}
          onPress={() => void logout()}
          className="min-h-12 items-center justify-center rounded-2xl bg-primary px-5 py-3"
        >
          <Text className="font-semibold text-surface">
            {isLoggingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
          </Text>
        </Pressable>
        {!!message && (
          <Text accessibilityRole="alert" className="text-base text-muted">
            {message}
          </Text>
        )}
      </View>
    </View>
  );
}
