import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SkillProgressResponse } from '@mam-tri-thuc/contracts';
import {
  AppText,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  ProgressIndicator,
} from '../../design-system/components';
import { colors, radius, spacing } from '../../design-system/tokens';
import { LearningLayout } from '../../layouts/app-shell';
import { getOrCreateLearningChildId } from '../../services/learning-entry-service';
import { learningApi } from '../../services/learning-api';

const stageView = {
  getting_started: { label: 'Bắt đầu', value: 25 },
  practicing: { label: 'Đang luyện tập', value: 50 },
  reinforcing: { label: 'Đang củng cố', value: 75 },
  ready_to_advance: { label: 'Sẵn sàng học nội dung mới', value: 100 },
} as const;

export default function LearningStatsPage() {
  const [progress, setProgress] = useState<SkillProgressResponse>();
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  async function reload() {
    setIsLoading(true);
    setIsError(false);
    try {
      const childId = await getOrCreateLearningChildId();
      setProgress(await learningApi.progress(childId));
    } catch {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }
  useEffect(() => {
    void reload();
  }, []);
  const skills = progress?.skills.filter((skill) => skill.completedSessions > 0) ?? [];
  const totalSessions = skills.reduce((total, skill) => total + skill.completedSessions, 0);
  const maxSessions = Math.max(1, ...skills.map((skill) => skill.completedSessions));
  return (
    <LearningLayout activeKey="stats" title="Thống kê" description="Hành trình học của con">
      {isLoading ? <LoadingState label="Đang tải tiến độ" /> : null}
      {isError ? <ErrorState onRetry={() => void reload()} /> : null}
      {!isLoading && !isError && skills.length === 0 ? (
        <EmptyState
          title="Chưa có tiến độ"
          description="Hoàn thành một bài học để xem tiến độ tại đây."
        />
      ) : null}
      {!isLoading && !isError && skills.length > 0 ? (
        <>
          <Card tone="green">
            <AppText variant="heading2" accessibilityRole="header">
              Con đã học được
            </AppText>
            <AppText>
              {totalSessions} buổi học · {skills.length} kỹ năng
            </AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              Mỗi buổi học là một bước tiến theo tốc độ của con.
            </AppText>
          </Card>
          <Card tone="outlined">
            <AppText variant="heading3" accessibilityRole="header">
              Buổi học theo kỹ năng
            </AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              Biểu đồ thể hiện số buổi đã hoàn thành, không phải điểm số.
            </AppText>
            {skills.map((skill) => (
              <View key={skill.skillId} style={styles.chartRow}>
                <AppText variant="label">{skill.skillName}</AppText>
                <View
                  style={styles.barTrack}
                  accessibilityLabel={`${skill.skillName}: ${skill.completedSessions} buổi học hoàn thành`}
                >
                  <View
                    style={[
                      styles.barFill,
                      { width: `${(skill.completedSessions / maxSessions) * 100}%` },
                    ]}
                  />
                </View>
                <AppText variant="caption" color={colors.textSecondary}>
                  {skill.completedSessions} buổi học
                </AppText>
              </View>
            ))}
          </Card>
          <AppText variant="heading3" accessibilityRole="header">
            Hành trình từng kỹ năng
          </AppText>
          {skills.map((skill) => (
            <Card key={skill.skillId} tone="outlined">
              <AppText variant="heading3">{skill.skillName}</AppText>
              <AppText color={colors.textSecondary}>{skill.skillDescription}</AppText>
              <ProgressIndicator
                value={stageView[skill.stage].value}
                label={`Giai đoạn: ${stageView[skill.stage].label}`}
              />
            </Card>
          ))}
        </>
      ) : null}
    </LearningLayout>
  );
}

const styles = StyleSheet.create({
  chartRow: { gap: spacing[2], paddingVertical: spacing[2] },
  barTrack: {
    height: spacing[3],
    borderRadius: radius.full,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
  },
  barFill: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.full },
});
