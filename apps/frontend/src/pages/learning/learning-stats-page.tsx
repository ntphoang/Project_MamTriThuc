import { useEffect, useState } from 'react';
import type { SkillProgressResponse } from '@mam-tri-thuc/contracts';
import {
  AppText,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../design-system/components';
import { colors } from '../../design-system/tokens';
import { LearningLayout } from '../../layouts/app-shell';
import { getOrCreateLearningChildId } from '../../services/learning-entry-service';
import { learningApi } from '../../services/learning-api';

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
  return (
    <LearningLayout activeKey="stats" title="Thống kê" description="Hành trình học của con">
      {isLoading ? <LoadingState label="Đang tải tiến độ" /> : null}
      {isError ? <ErrorState onRetry={() => void reload()} /> : null}
      {!isLoading && !isError && !progress?.skills.length ? (
        <EmptyState
          title="Chưa có tiến độ"
          description="Hoàn thành một bài học để xem tiến độ tại đây."
        />
      ) : null}
      {!isLoading && !isError
        ? progress?.skills.map((skill) => (
            <Card key={skill.skillId} tone="outlined">
              <AppText variant="heading3">Kỹ năng {skill.skillCode}</AppText>
              <AppText color={colors.textSecondary}>
                {skill.completedSessions} buổi học hoàn thành
              </AppText>
            </Card>
          ))
        : null}
    </LearningLayout>
  );
}
