import { router } from 'expo-router';
import { CheckCircle, EnvelopeSimple, WarningCircle } from 'phosphor-react-native';
import type { ComponentType } from 'react';
import { AuthLayout } from '../../layouts/app-shell';
import { Button, InlineMessage, PageHeader, Stack } from '../../design-system/components';
import { colors, sizes } from '../../design-system/tokens';

type StatusTone = 'success' | 'info' | 'error';

export function AuthStatusPage({
  title,
  description,
  tone = 'info',
  actionLabel,
  actionHref = '/auth/login',
  detail,
}: {
  title: string;
  description: string;
  tone?: StatusTone;
  actionLabel: string;
  actionHref?: '/auth/login' | '/auth/forgot-password' | '/auth/register';
  detail?: string;
}) {
  const StatusIcon: ComponentType<{ size?: number; color?: string }> =
    tone === 'success' ? CheckCircle : tone === 'error' ? WarningCircle : EnvelopeSimple;
  const iconColor = tone === 'error' ? colors.error : colors.primary;
  return (
    <AuthLayout>
      <Stack gap={sizes.control / 2}>
        <StatusIcon size={48} color={iconColor} />
        <PageHeader title={title} description={description} align="center" />
        {detail ? (
          <InlineMessage tone={tone === 'error' ? 'error' : 'info'}>{detail}</InlineMessage>
        ) : null}
        <Button onPress={() => router.replace(actionHref)}>{actionLabel}</Button>
      </Stack>
    </AuthLayout>
  );
}

export function EmailSentPage() {
  return (
    <AuthStatusPage
      title="Kiểm tra hộp thư"
      description="Chúng tôi đã gửi hướng dẫn bảo mật tới email của bạn."
      detail="Nếu chưa thấy email, hãy kiểm tra mục Thư rác hoặc thử gửi lại sau vài phút."
      actionLabel="Quay về đăng nhập"
    />
  );
}

export function VerifyEmailPage() {
  return (
    <AuthStatusPage
      title="Xác minh email"
      description="Mở email từ Mầm Tri Thức và chọn liên kết xác minh để hoàn tất đăng ký."
      detail="Sau khi xác minh, bạn có thể đăng nhập bằng email và mật khẩu vừa tạo."
      actionLabel="Đến trang đăng nhập"
    />
  );
}

export function ResetSuccessPage() {
  return (
    <AuthStatusPage
      title="Đặt lại mật khẩu thành công"
      description="Mật khẩu mới đã được cập nhật. Bạn có thể đăng nhập ngay bây giờ."
      tone="success"
      actionLabel="Đăng nhập"
    />
  );
}

export function SessionExpiredPage() {
  return (
    <AuthStatusPage
      title="Phiên đăng nhập đã hết hạn"
      description="Để bảo vệ tài khoản, bạn cần đăng nhập lại để tiếp tục."
      tone="error"
      actionLabel="Đăng nhập lại"
    />
  );
}

export function AuthErrorPage() {
  return (
    <AuthStatusPage
      title="Không thể hoàn tất yêu cầu"
      description="Liên kết này có thể đã hết hạn hoặc cấu hình chưa sẵn sàng."
      tone="error"
      actionLabel="Thử lại"
      actionHref="/auth/forgot-password"
    />
  );
}
