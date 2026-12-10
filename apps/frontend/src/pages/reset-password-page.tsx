import { useState } from 'react';
import { Link, Redirect, useLocalSearchParams } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from '../features/auth/auth-schema';
import { useAuth } from '../features/auth/auth-context';
import { tokens } from '../design-system/tokens';

export default function ResetPasswordPage() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const { status, resetPassword } = useAuth();
  const [isComplete, setIsComplete] = useState(false);
  const [message, setMessage] = useState('');
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', passwordConfirmation: '' },
  });
  const submit = handleSubmit(async ({ password }) => {
    setMessage('');
    if (typeof token !== 'string' || !token) {
      setMessage('Liên kết đặt lại không hợp lệ hoặc đã hết hạn.');
      return;
    }
    try {
      await resetPassword(token, password);
      setIsComplete(true);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Chưa đổi được mật khẩu. Cậu thử lại nhé.',
      );
    }
  });
  if (status === 'authenticated') return <Redirect href="/learn/home" />;
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: tokens.colors.background,
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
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
            style={{
              fontSize: 24,
              fontWeight: '700',
              color: tokens.colors.text,
            }}
          >
            Đặt mật khẩu mới
          </Text>
          {isComplete ? (
            <Text style={{ color: tokens.colors.text }}>
              Mật khẩu đã được đổi. Cậu có thể đăng nhập.
            </Text>
          ) : (
            <>
              {(['password', 'passwordConfirmation'] as const).map((name) => (
                <View key={name} style={{ gap: 8 }}>
                  <Text
                    style={{ fontWeight: '600', color: tokens.colors.text }}
                  >
                    {name === 'password'
                      ? 'Mật khẩu mới (ít nhất 8 ký tự)'
                      : 'Xác nhận mật khẩu mới'}
                  </Text>
                  <Controller
                    control={control}
                    name={name}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <TextInput
                        accessibilityLabel={
                          name === 'password'
                            ? 'Mật khẩu mới'
                            : 'Xác nhận mật khẩu mới'
                        }
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        secureTextEntry
                        autoComplete="new-password"
                        placeholder="••••••••"
                        placeholderTextColor={tokens.colors.placeholder}
                        editable={!isSubmitting}
                        style={{
                          height: 50,
                          borderWidth: 1,
                          borderColor: tokens.colors.border,
                          borderRadius: 25,
                          paddingHorizontal: 16,
                          color: tokens.colors.text,
                        }}
                      />
                    )}
                  />
                  {errors[name] && (
                    <Text
                      accessibilityRole="alert"
                      style={{ color: '#a33a36' }}
                    >
                      {errors[name]?.message}
                    </Text>
                  )}
                </View>
              ))}
              <Pressable
                accessibilityRole="button"
                disabled={isSubmitting}
                onPress={() => void submit()}
                style={{
                  height: 50,
                  borderRadius: 25,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: tokens.colors.primary,
                }}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={{ color: '#fff', fontWeight: '600' }}>
                    Đổi mật khẩu
                  </Text>
                )}
              </Pressable>
            </>
          )}
          {!!message && (
            <Text accessibilityRole="alert" style={{ color: '#a33a36' }}>
              {message}
            </Text>
          )}
          <Link href="/" asChild>
            <Pressable accessibilityRole="button">
              <Text style={{ color: tokens.colors.primary, fontWeight: '600' }}>
                Về đăng nhập
              </Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
