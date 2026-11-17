import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { EnvelopeSimple, LockSimple } from 'phosphor-react-native';
import { AuthFooterLink } from '../../src/components/auth-text-link';
import { AuthLayout } from '../../src/layouts/app-shell';
import { useAuthFormStore } from '../../src/store/auth-form-store';
import { registerParent } from '../../src/services/auth-service';
import { registerSchema, type RegisterFormValues } from '../../src/features/auth/auth-schemas';
import { Button, InlineMessage, PageHeader, TextInput } from '../../src/design-system/components';

export default function RegisterPage() {
  const { isSubmitting, setIsSubmitting } = useAuthFormStore();
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: { email: '', password: '', confirmation: '' },
  });
  async function handleRegister({ email, password }: RegisterFormValues) {
    setIsSubmitting(true);
    try {
      const result = await registerParent(email, password);
      if (result.session) router.replace('/auth/account');
      else router.replace('/auth/verify-email');
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'Không thể tạo tài khoản.',
      });
    }
    setIsSubmitting(false);
  }
  return (
    <AuthLayout>
      <PageHeader
        title="Bắt đầu cùng Mầm"
        description="Tạo tài khoản phụ huynh để đồng hành cùng con."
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
            placeholder="Tạo mật khẩu"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            secureTextEntry
          />
        )}
      />
      <Controller
        control={control}
        name="confirmation"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            label="Nhập lại mật khẩu"
            leadingIcon={LockSimple}
            placeholder="Nhập lại mật khẩu"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.confirmation?.message}
            secureTextEntry
          />
        )}
      />
      {errors.root?.message ? (
        <InlineMessage tone="error">{errors.root.message}</InlineMessage>
      ) : null}
      <Button loading={isSubmitting} onPress={handleSubmit(handleRegister)}>
        Tạo tài khoản
      </Button>
      <AuthFooterLink prompt="Đã có tài khoản?" href="/auth/login" label="Đăng nhập" />
    </AuthLayout>
  );
}
