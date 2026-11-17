import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { EnvelopeSimple, LockSimple } from 'phosphor-react-native';
import { AuthFooterLink, AuthTextLink } from '../../src/components/auth-text-link';
import { AuthLayout } from '../../src/layouts/app-shell';
import { useAuthFormStore } from '../../src/store/auth-form-store';
import {
  isGoogleSignInEnabled,
  loginParent,
  loginWithGoogle,
} from '../../src/services/auth-service';
import { loginSchema, type LoginFormValues } from '../../src/features/auth/auth-schemas';
import {
  Button,
  GoogleBrandIcon,
  InlineMessage,
  PageHeader,
  TextInput,
} from '../../src/design-system/components';

export default function LoginPage() {
  const { isSubmitting, setIsSubmitting } = useAuthFormStore();
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: { email: '', password: '' },
  });
  async function handleLogin({ email, password }: LoginFormValues) {
    setIsSubmitting(true);
    try {
      await loginParent(email, password);
      router.replace('/auth/account');
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'Không thể đăng nhập.',
      });
    }
    setIsSubmitting(false);
  }
  async function handleGoogleLogin() {
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'Không thể đăng nhập bằng Google.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <AuthLayout>
      <PageHeader
        title="Chào mừng trở lại"
        description="Đăng nhập để tiếp tục đồng hành cùng con."
        align="center"
      />
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            label="Email"
            leadingIcon={EnvelopeSimple}
            placeholder="emailcuaban@gmail.com"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            label="Mật khẩu"
            leadingIcon={LockSimple}
            placeholder="Nhập mật khẩu"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            secureTextEntry
          />
        )}
      />
      {errors.root?.message ? (
        <InlineMessage tone="error">{errors.root.message}</InlineMessage>
      ) : null}
      <AuthTextLink href="/auth/forgot-password" align="end">
        Quên mật khẩu?
      </AuthTextLink>
      <Button loading={isSubmitting} onPress={handleSubmit(handleLogin)}>
        Đăng nhập
      </Button>
      <Button
        variant="secondary"
        leadingIcon={GoogleBrandIcon}
        disabled={!isGoogleSignInEnabled}
        onPress={handleGoogleLogin}
      >
        Tiếp tục với Google
      </Button>
      {!isGoogleSignInEnabled ? (
        <InlineMessage tone="info">
          Google Sign-In chưa sẵn sàng trong môi trường này.
        </InlineMessage>
      ) : null}
      <AuthFooterLink prompt="Chưa có tài khoản?" href="/auth/register" label="Đăng ký" />
    </AuthLayout>
  );
}
