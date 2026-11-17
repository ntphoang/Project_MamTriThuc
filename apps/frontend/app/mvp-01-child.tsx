import { useState } from 'react';
import { ChildLayout } from '../src/layouts/app-shell';
import { AppText, Button, Card } from '../src/design-system/components';
import { colors, spacing } from '../src/design-system/tokens';
export default function ChildPreview() {
  const [activeKey, setActiveKey] = useState('today');
  return (
    <ChildLayout activeKey={activeKey} onSelect={setActiveKey}>
      <Card tone="green">
        <AppText variant="heading3">Bài học tiếp theo</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Đọc câu ngắn · khoảng 8 phút
        </AppText>
        <Button onPress={() => undefined}>Bắt đầu</Button>
      </Card>
      <AppText variant="heading2" accessibilityRole="header" style={{ marginTop: spacing[1] }}>
        Đang luyện
      </AppText>
      <Card tone="green">
        <AppText variant="heading3">Đọc câu ngắn</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Mình đã đi được 3 trong 5 bước.
        </AppText>
      </Card>
      <Card tone="outlined">
        <AppText variant="heading3">Từ vựng quanh em</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Tiếp tục khi con sẵn sàng.
        </AppText>
      </Card>
    </ChildLayout>
  );
}
