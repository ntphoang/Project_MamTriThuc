import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { LockSimple } from 'phosphor-react-native';
import { AuthLayout } from '../../layouts/app-shell';
import { updateParentPassword } from '../../services/auth-service';
import {
  passwordResetSchema,
  type PasswordResetFormValues,
} from '../../features/auth/auth-schemas';
import { Button, InlineMessage, PageHeader, TextInput } from '../../design-system/components';

export default function SetNewPasswordPage() {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<PasswordResetFormValues>({
    resolver: zodResolver(passwordResetSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: { password: '', confirmation: '' },
  });
  async function submit(values: PasswordResetFormValues) {
    try {
      await updateParentPassword(values.password);
      router.replace('/auth/reset-success');
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'Không thể cập nhật mật khẩu.',
      });
    }
  }
  return (
    <AuthLayout>
      <PageHeader
        title="Đặt mật khẩu mới"
        description="Tạo mật khẩu mới có ít nhất 8 ký tự."
        align="center"
      />
      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            label="Mật khẩu mới"
            leadingIcon={LockSimple}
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
            label="Nhập lại mật khẩu mới"
            leadingIcon={LockSimple}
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
      <Button loading={isSubmitting} onPress={handleSubmit(submit)}>
        Cập nhật mật khẩu
      </Button>
    </AuthLayout>
  );
}
