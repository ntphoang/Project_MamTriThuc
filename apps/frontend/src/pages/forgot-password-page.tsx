import { useState } from 'react';
import { Link, Redirect } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from '../features/auth/auth-schema';
import { useAuth } from '../features/auth/auth-context';
import { tokens } from '../design-system/tokens';
import { AppIcon } from '../design-system/app-icon';
import brand from '../../assets/auth/brand.png';
import authHeroIllustration from '../../assets/auth/auth-hero-illustration.png';

export default function ForgotPasswordPage() {
  const { status, sendPasswordReset } = useAuth();
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });
  const submit = handleSubmit(async (values) => {
    setMessage('');
    try {
      await sendPasswordReset(values);
      setHasSubmitted(true);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Chưa gửi được email. Cậu thử lại nhé.',
      );
    }
  });
  if (status === 'authenticated') return <Redirect href="/learn/home" />;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f0f8f1' }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, alignItems: 'center' }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 393,
            minHeight: 852,
            backgroundColor: '#fff',
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              height: 360,
              backgroundColor: '#f0f8f1',
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                position: 'absolute',
                left: -30,
                top: 180,
                width: 480,
                height: 210,
                borderRadius: 120,
                backgroundColor: '#dcefe1',
              }}
            />
            <View
              style={{
                position: 'absolute',
                left: 210,
                top: 230,
                width: 300,
                height: 150,
                borderRadius: 100,
                backgroundColor: '#86b995',
              }}
            />
            <View
              style={{
                position: 'absolute',
                right: 39,
                top: 62,
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: '#d9a441',
              }}
            />
            <Image source={authHeroIllustration} resizeMode="stretch" accessibilityIgnoresInvertColors style={{ position: 'absolute', width: '100%', height: '100%' }} />
            <View
              style={{
                position: 'absolute',
                left: 24,
                top: 52,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Image
                source={brand}
                accessibilityIgnoresInvertColors
                style={{ width: 40, height: 40 }}
              />
              <Text
                style={{
                  fontSize: 19,
                  lineHeight: 28,
                  fontWeight: '700',
                  color: tokens.colors.text,
                }}
              >
                Mầm Tri Thức
              </Text>
            </View>
          </View>
          <View
            style={{
              marginTop: -50,
              minHeight: 560,
              padding: 24,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              backgroundColor: '#fff',
              gap: 14,
            }}
          >
            <Text
              accessibilityRole="header"
              style={{
                fontSize: 26,
                lineHeight: 38,
                fontWeight: '700',
                color: tokens.colors.text,
              }}
            >
              Khôi phục mật khẩu
            </Text>
            {hasSubmitted ? (
              <Text style={{ lineHeight: 22, color: tokens.colors.text }}>
                Nếu email đã đăng ký, cậu sẽ nhận được hướng dẫn đặt lại mật
                khẩu.
              </Text>
            ) : (
              <>
                <Text
                  style={{
                    color: tokens.colors.muted,
                    fontSize: 14,
                    lineHeight: 20,
                  }}
                >
                  Nhập email để nhận hướng dẫn đặt lại mật khẩu.
                </Text>
                <Text style={{ fontWeight: '600', color: tokens.colors.text }}>
                  Email
                </Text>
                <View
                  style={{
                    height: 50,
                    borderWidth: 1,
                    borderColor: tokens.colors.border,
                    borderRadius: 25,
                    paddingHorizontal: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <AppIcon name="email" />
                  <Controller
                    control={control}
                    name="email"
                    render={({ field: { value, onChange, onBlur } }) => (
                      <TextInput
                        accessibilityLabel="Email"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        autoComplete="email"
                        placeholder="ten@example.com"
                        placeholderTextColor={tokens.colors.placeholder}
                        editable={!isSubmitting}
                        style={{
                          flex: 1,
                          color: tokens.colors.text,
                          padding: 0,
                        }}
                      />
                    )}
                  />
                </View>
                {errors.email && (
                  <Text accessibilityRole="alert" style={{ color: '#a33a36' }}>
                    {errors.email.message}
                  </Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isSubmitting }}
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
                      Gửi hướng dẫn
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
              <Pressable
                accessibilityRole="button"
                style={{
                  width: '100%',
                  height: 50,
                  borderWidth: 1,
                  borderColor: '#86b995',
                  borderRadius: 25,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    color: tokens.colors.primary,
                    fontWeight: '600',
                    fontSize: 16,
                  }}
                >
                  Quay lại đăng nhập
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
