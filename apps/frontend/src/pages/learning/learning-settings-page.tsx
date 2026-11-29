import { AppText, Card } from '../../design-system/components';
import { SignOutButton } from '../../components/sign-out-button';
import { LearningLayout } from '../../layouts/app-shell';

export default function LearningSettingsPage() {
  return (
    <LearningLayout activeKey="settings" title="Cài đặt" description="Tài khoản và ứng dụng">
      <Card tone="outlined">
        <AppText variant="heading3">Tài khoản phụ huynh</AppText>
        <SignOutButton />
      </Card>
    </LearningLayout>
  );
}
