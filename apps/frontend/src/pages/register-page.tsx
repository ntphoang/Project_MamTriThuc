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
import {
  registrationSchema,
  type RegistrationValues,
} from '../features/auth/auth-schema';
import { useAuth } from '../features/auth/auth-context';
import { tokens } from '../design-system/tokens';
import { AppIcon, type AppIconName } from '../design-system/app-icon';
import brand from '../../assets/auth/brand.png';
import authHeroIllustration from '../../assets/auth/auth-hero-illustration.png';

export default function RegisterPage() {
  const { status, signUp, resendVerification } = useAuth();
  const [message, setMessage] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const {
    control,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { email: '', password: '', passwordConfirmation: '' },
  });
  const submit = handleSubmit(async (values) => {
    setMessage('');
    try {
      await signUp(values);
      setRegisteredEmail(values.email.trim().toLowerCase());
      reset({ email: '', password: '', passwordConfirmation: '' });
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Chưa tạo được tài khoản. Cậu thử lại nhé.',
      );
    }
  });
  if (status === 'authenticated') return <Redirect href="/learn/home" />;
  function field(
    name: 'email' | 'password' | 'passwordConfirmation',
    label: string,
    icon: AppIconName,
    autoComplete: 'email' | 'new-password',
  ) {
    const isPassword = name !== 'email';
    const isVisible =
      name === 'password' ? isPasswordVisible : isConfirmationVisible;
    const setIsVisible =
      name === 'password' ? setIsPasswordVisible : setIsConfirmationVisible;
    return (
      <View style={{ gap: 6 }}>
        <Text
          style={{
            fontSize: 14,
            lineHeight: 20,
            fontWeight: '600',
            color: tokens.colors.text,
          }}
        >
          {label}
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
          <AppIcon name={icon} />
          <Controller
            control={control}
            name={name}
            render={({ field: { value, onChange, onBlur } }) => (
              <TextInput
                accessibilityLabel={label}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                keyboardType={isPassword ? 'default' : 'email-address'}
                autoComplete={autoComplete}
                secureTextEntry={isPassword && !isVisible}
                placeholder={isPassword ? '••••••••' : 'ten@example.com'}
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
          {isPassword && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              onPress={() => setIsVisible(!isVisible)}
            >
              <AppIcon name={isVisible ? 'showPassword' : 'hidePassword'} />
            </Pressable>
          )}
        </View>
        {errors[name] && (
          <Text
            accessibilityRole="alert"
            style={{ color: '#a33a36', fontSize: 13 }}
          >
            {errors[name]?.message}
          </Text>
        )}
      </View>
    );
  }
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
              <Image source={brand} style={{ width: 40, height: 40 }} />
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
              Tạo tài khoản phụ huynh
            </Text>
            <Text
              style={{
                fontSize: 14,
                lineHeight: 20,
                color: tokens.colors.muted,
              }}
            >
              Phụ huynh quản lý tài khoản và hồ sơ trẻ.
            </Text>
            {status === 'restoring' ? (
              <ActivityIndicator accessibilityLabel="Đang khôi phục phiên" />
            ) : registeredEmail ? (
              <>
                <Text style={{ color: tokens.colors.text, lineHeight: 22 }}>
                  Tớ đã gửi liên kết xác thực tới {registeredEmail}. Cậu kiểm
                  tra hộp thư và spam, rồi mở liên kết trong 30 phút nhé.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={isResending}
                  onPress={() => {
                    setIsResending(true);
                    void resendVerification(registeredEmail)
                      .then(() =>
                        setMessage('Đã yêu cầu gửi lại email xác thực.'),
                      )
                      .catch((error: unknown) =>
                        setMessage(
                          error instanceof Error
                            ? error.message
                            : 'Chưa gửi lại được.',
                        ),
                      )
                      .finally(() => setIsResending(false));
                  }}
                >
                  <Text
                    style={{ color: tokens.colors.primary, fontWeight: '600' }}
                  >
                    {isResending ? 'Đang gửi lại…' : 'Gửi lại email xác thực'}
                  </Text>
                </Pressable>
              </>
            ) : (
              <>
                {field('email', 'Email', 'email', 'email')}
                {field(
                  'password',
                  'Mật khẩu (ít nhất 8 ký tự)',
                  'password',
                  'new-password',
                )}
                {field(
                  'passwordConfirmation',
                  'Xác nhận mật khẩu',
                  'password',
                  'new-password',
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
                    marginTop: 16,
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
                    {isSubmitting ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}
                  </Text>
                </Pressable>
              </>
            )}
            {!!message && (
              <Text
                accessibilityRole="alert"
                style={{
                  color: registeredEmail ? tokens.colors.muted : '#a33a36',
                  fontSize: 14,
                }}
              >
                {message}
              </Text>
            )}
            {!registeredEmail && status !== 'restoring' && (
              <Pressable
                accessibilityRole="button"
                disabled={isResending}
                onPress={() => {
                  setIsResending(true);
                  void resendVerification(getValues('email'))
                    .then(() =>
                      setMessage(
                        'Nếu email đã đăng ký, cậu sẽ nhận được liên kết xác thực.',
                      ),
                    )
                    .catch((error: unknown) =>
                      setMessage(
                        error instanceof Error
                          ? error.message
                          : 'Chưa gửi lại được.',
                      ),
                    )
                    .finally(() => setIsResending(false));
                }}
              >
                <Text
                  style={{ color: tokens.colors.primary, fontWeight: '600' }}
                >
                  {isResending
                    ? 'Đang gửi lại…'
                    : 'Đã đăng ký? Gửi lại email xác thực'}
                </Text>
              </Pressable>
            )}
            <Link href="/" asChild>
              <Pressable accessibilityRole="button">
                <Text style={{ fontSize: 14, color: tokens.colors.muted }}>
                  Đã có tài khoản?{' '}
                  <Text
                    style={{ color: tokens.colors.primary, fontWeight: '600' }}
                  >
                    Đăng nhập
                  </Text>
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
