import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { router } from 'expo-router';
import { EnvelopeSimple } from 'phosphor-react-native';
import { AuthFooterLink } from '../../src/components/auth-text-link';
import { AuthLayout } from '../../src/layouts/app-shell';
import { useAuthFormStore } from '../../src/store/auth-form-store';
import { getAuthRedirectUrl, requestPasswordReset } from '../../src/services/auth-service';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../../src/features/auth/auth-schemas';
import { Button, InlineMessage, PageHeader, TextInput } from '../../src/design-system/components';

export default function ForgotPasswordPage() {
  const { isSubmitting, setIsSubmitting } = useAuthFormStore();
  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: { email: '' },
  });
  async function handleReset({ email }: ForgotPasswordFormValues) {
    setIsSubmitting(true);
    try {
      await requestPasswordReset(email, getAuthRedirectUrl('/auth/set-new-password'));
      router.replace('/auth/email-sent');
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'Không thể gửi hướng dẫn.',
      });
    }
    setIsSubmitting(false);
  }
  return (
    <AuthLayout>
      <PageHeader
        title="Quên mật khẩu"
        description="Nhập email để nhận hướng dẫn đặt lại mật khẩu."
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
      {errors.root?.message ? (
        <InlineMessage tone="error">{errors.root.message}</InlineMessage>
      ) : null}
      <Button loading={isSubmitting} onPress={handleSubmit(handleReset)}>
        Gửi hướng dẫn
      </Button>
      <AuthFooterLink prompt="Đã nhớ mật khẩu?" href="/auth/login" label="Đăng nhập" />
    </AuthLayout>
  );
}
