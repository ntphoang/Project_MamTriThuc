import { router } from 'expo-router';
import { ArrowLeft, BookOpen, Calculator, Globe } from 'phosphor-react-native';
import { useState } from 'react';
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
import { usePublishedLessons } from '../../features/learning/use-published-lessons';
import { LearningLayout } from '../../layouts/app-shell';

type SubjectCode = 'TV' | 'TOAN' | 'EN';
const subjects = [
  {
    code: 'TV',
    name: 'Tiếng Việt',
    description: 'Đọc và hiểu những câu chuyện gần gũi.',
    icon: BookOpen,
  },
  {
    code: 'TOAN',
    name: 'Toán',
    description: 'Khám phá con số và cách giải quyết vấn đề.',
    icon: Calculator,
  },
  {
    code: 'EN',
    name: 'Tiếng Anh',
    description: 'Làm quen từ ngữ và giao tiếp đơn giản.',
    icon: Globe,
  },
] as const;

export default function ParentLearningCatalogPage() {
  const { childId, lessons, isLoading, isError, reload } = usePublishedLessons();
  const [subjectCode, setSubjectCode] = useState<SubjectCode>();
  const [skillCode, setSkillCode] = useState<string>();
  const availableSubjects = new Set(lessons.map((lesson) => lesson.skillCode.split('-')[0]));
  const subjectLessons = lessons.filter((lesson) => lesson.skillCode.startsWith(`${subjectCode}-`));
  const skillCodes = [...new Set(subjectLessons.map((lesson) => lesson.skillCode))];
  const selectedLessons = subjectLessons.filter((lesson) => lesson.skillCode === skillCode);

  return (
    <LearningLayout
      activeKey="lessons"
      title="Bài học"
      description="Chọn môn, kỹ năng rồi bắt đầu học"
    >
      {isLoading ? <LoadingState label="Đang tải bài học" /> : null}
      {isError ? <ErrorState onRetry={() => void reload()} /> : null}
      {!isLoading && !isError && !subjectCode ? (
        <View style={{ gap: spacing[3] }}>
          <AppText variant="heading2" accessibilityRole="header">
            Chọn môn học
          </AppText>
          {subjects.map(({ code, name, description, icon }) => {
            const isAvailable = availableSubjects.has(code);
            return (
              <Card key={code} tone="outlined">
                <AppText variant="heading3">{name}</AppText>
                <AppText color={colors.textSecondary}>{description}</AppText>
                {!isAvailable ? (
                  <AppText variant="caption">Chưa có bài học được phát hành</AppText>
                ) : null}
                <Button
                  variant="secondary"
                  leadingIcon={icon}
                  disabled={!isAvailable}
                  onPress={() => setSubjectCode(code)}
                >
                  Chọn {name}
                </Button>
              </Card>
            );
          })}
          {lessons.length === 0 ? (
            <EmptyState
              title="Chưa có bài học"
              description="Bài học sẽ xuất hiện khi được phát hành."
            />
          ) : null}
        </View>
      ) : null}
      {!isLoading && !isError && subjectCode && !skillCode ? (
        <View style={{ gap: spacing[3] }}>
          <Button
            variant="tertiary"
            leadingIcon={ArrowLeft}
            onPress={() => setSubjectCode(undefined)}
          >
            Chọn môn khác
          </Button>
          <AppText variant="heading2" accessibilityRole="header">
            Chọn kỹ năng
          </AppText>
          {skillCodes.map((code) => (
            <Card key={code} tone="outlined">
              <AppText variant="heading3">
                {subjectLessons.find((lesson) => lesson.skillCode === code)?.skillName}
              </AppText>
              <AppText color={colors.textSecondary}>
                {subjectLessons.find((lesson) => lesson.skillCode === code)?.skillDescription}
              </AppText>
              <AppText variant="caption">
                {subjectLessons.filter((lesson) => lesson.skillCode === code).length} bài học
              </AppText>
              <Button onPress={() => setSkillCode(code)}>Xem bài học</Button>
            </Card>
          ))}
        </View>
      ) : null}
      {!isLoading && !isError && subjectCode && skillCode ? (
        <View style={{ gap: spacing[3] }}>
          <Button
            variant="tertiary"
            leadingIcon={ArrowLeft}
            onPress={() => setSkillCode(undefined)}
          >
            Chọn kỹ năng khác
          </Button>
          <AppText variant="heading2" accessibilityRole="header">
            {selectedLessons[0]?.skillName}
          </AppText>
          {selectedLessons.map((lesson) => (
            <Card key={lesson.lessonVersionId} tone="outlined">
              <LessonIllustration skillCode={lesson.skillCode} />
              <AppText variant="heading3">{lesson.title}</AppText>
              <AppText color={colors.textSecondary}>{lesson.objective}</AppText>
              <AppText variant="caption">Khoảng {lesson.estimatedMinutes} phút</AppText>
              <Button
                disabled={!childId}
                onPress={() => {
                  if (!childId) return;
                  router.push({
                    pathname: '/learn/lesson/[lessonVersionId]',
                    params: { lessonVersionId: lesson.lessonVersionId, childId },
                  });
                }}
              >
                Mở bài học
              </Button>
            </Card>
          ))}
        </View>
      ) : null}
    </LearningLayout>
  );
}
