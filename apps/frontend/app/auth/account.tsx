import { AuthLayout } from '../../src/layouts/app-shell';
import { ProtectedRoute } from '../../src/components/auth-guard';
import { SignOutButton } from '../../src/components/sign-out-button';
import { AppText, Card, PageHeader, Stack } from '../../src/design-system/components';
import { useAuthSession } from '../../src/hooks/use-auth-session';

function AccountContent() {
  const { session } = useAuthSession();

  return (
    <AuthLayout>
      <PageHeader
        title="Bạn đã đăng nhập"
        description="Phiên phụ huynh này được bảo vệ bởi Supabase Auth."
        align="center"
      />
      <Card>
        <Stack>
          <AppText variant="label">Tài khoản</AppText>
          <AppText>{session?.user.email ?? 'Không có email'}</AppText>
        </Stack>
      </Card>
      <SignOutButton />
    </AuthLayout>
  );
}

export default function AccountPage() {
  return (
    <ProtectedRoute>
      <AccountContent />
    </ProtectedRoute>
  );
}
