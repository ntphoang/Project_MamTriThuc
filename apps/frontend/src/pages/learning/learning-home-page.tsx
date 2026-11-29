import { router } from 'expo-router';
import { ArrowRight, BookOpen, Play } from 'phosphor-react-native';
import { View } from 'react-native';
import { LessonIllustration } from '../../components/lesson-illustration';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../design-system/components';
import { colors, spacing } from '../../design-system/tokens';
import { useLearningHome } from '../../features/learning/use-learning-home';
import { LearningLayout } from '../../layouts/app-shell';

export default function LearningHomePage() {
  const { data, isLoading, isError, reload } = useLearningHome();
  const featuredLesson = data?.featuredLesson;

  return (
    <LearningLayout activeKey="home" title="Mầm Tri Thức" description="Mỗi ngày một bước nhỏ">
      {isLoading ? <LoadingState label="Đang chuẩn bị trang chủ" /> : null}
      {isError ? <ErrorState onRetry={() => void reload()} /> : null}
      {!isLoading && !isError && data ? (
        <View style={{ gap: spacing[5] }}>
          <Card tone="green">
            {featuredLesson ? <LessonIllustration skillCode={featuredLesson.skillCode} /> : null}
            <AppText variant="heading2" accessibilityRole="header">
              {data.isResuming
                ? 'Tiếp tục hành trình của con'
                : data.completedSessions === 0
                  ? 'Sẵn sàng học điều mới?'
                  : 'Hôm nay mình học gì?'}
            </AppText>
            <AppText color={colors.textSecondary}>
              {featuredLesson
                ? featuredLesson.title
                : data.hasPublishedLessons
                  ? 'Chọn một bài học phù hợp trong danh sách bài học.'
                  : 'Bài học sẽ xuất hiện khi được phát hành.'}
            </AppText>
            {featuredLesson ? (
              <AppText variant="caption" color={colors.textSecondary}>
                Khoảng {featuredLesson.estimatedMinutes} phút
              </AppText>
            ) : null}
            {featuredLesson ? (
              <Button
                leadingIcon={Play}
                onPress={() =>
                  router.push({
                    pathname: '/learn/lesson/[lessonVersionId]',
                    params: {
                      lessonVersionId: featuredLesson.lessonVersionId,
                      childId: data.childId,
                    },
                  })
                }
              >
                {data.isResuming ? 'Học tiếp' : 'Bắt đầu học'}
              </Button>
            ) : data.hasPublishedLessons ? (
              <Button leadingIcon={BookOpen} onPress={() => router.push('/learn')}>
                Chọn bài học
              </Button>
            ) : null}
          </Card>
          {data.completedSessions > 0 ? (
            <Card tone="outlined">
              <AppText variant="heading3" accessibilityRole="header">
                Hành trình của con
              </AppText>
              <AppText color={colors.textSecondary}>
                {data.completedSessions} buổi học hoàn thành · {data.learnedSkills} kỹ năng đã học
              </AppText>
              <Button
                variant="tertiary"
                leadingIcon={ArrowRight}
                onPress={() => router.push('/learn/stats')}
              >
                Xem thống kê
              </Button>
            </Card>
          ) : null}
          {data.hasPublishedLessons && featuredLesson ? (
            <Button
              variant="secondary"
              leadingIcon={BookOpen}
              onPress={() => router.push('/learn')}
            >
              Xem tất cả bài học
            </Button>
          ) : !data.hasPublishedLessons ? (
            <EmptyState
              title="Chưa có bài học"
              description="Bài học sẽ xuất hiện khi được phát hành."
            />
          ) : null}
        </View>
      ) : null}
    </LearningLayout>
  );
}
