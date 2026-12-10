import { useState } from 'react';
import { Link, Redirect } from 'expo-router';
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
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginValues } from '../features/auth/auth-schema';
import { useAuth } from '../features/auth/auth-context';
import { tokens } from '../design-system/tokens';
import { AppIcon } from '../design-system/app-icon';

import brand from '../../assets/auth/brand.png';

export default function LoginPage() {
  const { status, signIn } = useAuth();
  const [message, setMessage] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const {
    control,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const submit = handleSubmit(async (values) => {
    setMessage('');
    try {
      await signIn(values);
      resetField('password');
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Đăng nhập chưa thành công.',
      );
    }
  });
  if (status === 'authenticated') return <Redirect href="/learn/home" />;
  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: '#f0f8f1' }}>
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
              Chào mừng trở lại
            </Text>
            <Text
              style={{
                fontSize: 14,
                lineHeight: 20,
                color: tokens.colors.muted,
              }}
            >
              Đăng nhập để tiếp tục đồng hành cùng con.
            </Text>
            {status === 'restoring' ? (
              <ActivityIndicator accessibilityLabel="Đang khôi phục phiên" />
            ) : (
              <>
                <View style={{ gap: 6 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      lineHeight: 20,
                      fontWeight: '600',
                      color: tokens.colors.text,
                    }}
                  >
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
                            fontSize: 15,
                            color: tokens.colors.text,
                            padding: 0,
                          }}
                        />
                      )}
                    />
                  </View>
                  {errors.email && (
                    <Text
                      accessibilityRole="alert"
                      style={{ color: '#a33a36' }}
                    >
                      {errors.email.message}
                    </Text>
                  )}
                </View>
                <View style={{ gap: 6 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      lineHeight: 20,
                      fontWeight: '600',
                      color: tokens.colors.text,
                    }}
                  >
                    Mật khẩu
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
                    <AppIcon name="password" />
                    <Controller
                      control={control}
                      name="password"
                      render={({ field: { value, onChange, onBlur } }) => (
                        <TextInput
                          accessibilityLabel="Mật khẩu"
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          secureTextEntry={!isPasswordVisible}
                          autoComplete="current-password"
                          placeholder="••••••••"
                          placeholderTextColor={tokens.colors.placeholder}
                          editable={!isSubmitting}
                          onSubmitEditing={() => void submit()}
                          style={{
                            flex: 1,
                            fontSize: 15,
                            color: tokens.colors.text,
                            padding: 0,
                          }}
                        />
                      )}
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                      }
                      onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                    >
                      <AppIcon
                        name={
                          isPasswordVisible ? 'showPassword' : 'hidePassword'
                        }
                      />
                    </Pressable>
                  </View>
                  {errors.password && (
                    <Text
                      accessibilityRole="alert"
                      style={{ color: '#a33a36' }}
                    >
                      {errors.password.message}
                    </Text>
                  )}
                </View>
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
                    marginTop: 34,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      lineHeight: 23,
                      fontWeight: '600',
                      color: '#fff',
                    }}
                  >
                    {isSubmitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
                  </Text>
                </Pressable>
                <Link href="/register" asChild>
                  <Pressable
                    accessibilityRole="button"
                    style={{ alignSelf: 'flex-start', marginTop: 2 }}
                  >
                    <Text
                      style={{
                        color: tokens.colors.primary,
                        fontSize: 14,
                        fontWeight: '600',
                      }}
                    >
                      Chưa có tài khoản? Đăng ký
                    </Text>
                  </Pressable>
                </Link>
              </>
            )}
            {!!message && (
              <Text
                accessibilityRole="alert"
                style={{ color: '#a33a36', fontSize: 14 }}
              >
                {message}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
