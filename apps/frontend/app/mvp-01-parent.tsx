import { useState } from 'react';
import { ParentLayout } from '../src/layouts/app-shell';
import { AppText, Card } from '../src/design-system/components';
import { colors } from '../src/design-system/tokens';
export default function ParentPreview() {
  const [activeKey, setActiveKey] = useState('overview');
  return (
    <ParentLayout activeKey={activeKey} onSelect={setActiveKey}>
      <AppText variant="heading3">Hôm nay</AppText>
      <Card tone="green">
        <AppText variant="caption" color={colors.textSecondary}>
          Bé An đã học 12 phút và hoàn thành 1 bài.
        </AppText>
      </Card>
      <AppText variant="heading2" accessibilityRole="header">
        Cần biết hôm nay
      </AppText>
      <Card tone="green">
        <AppText variant="heading3">Đang luyện đọc câu ngắn</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Con cần thêm thời gian với câu có nhiều từ.
        </AppText>
      </Card>
      <Card tone="outlined">
        <AppText variant="heading3">Gợi ý đồng hành</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Cùng con đọc một câu ngắn trước giờ ngủ.
        </AppText>
      </Card>
      <AppText variant="heading2" accessibilityRole="header">
        Hoạt động gần đây
      </AppText>
      <Card tone="outlined">
        <AppText variant="heading3">Hoàn thành · Đọc câu ngắn</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Hôm nay · 8 phút
        </AppText>
      </Card>
    </ParentLayout>
  );
}
