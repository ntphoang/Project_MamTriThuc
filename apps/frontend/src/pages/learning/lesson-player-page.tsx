import { useLocalSearchParams, router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'phosphor-react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type {
  PublishedLessonResponse,
  StartLearningSessionResponse,
  SubmitAttemptResponse,
} from '@mam-tri-thuc/contracts';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingState,
  Radio,
} from '../../design-system/components';
import { colors, spacing } from '../../design-system/tokens';
import { LessonIllustration } from '../../components/lesson-illustration';
import {
  clearLearningSession,
  getSavedLearningSession,
  saveLearningSession,
} from '../../services/learning-session-storage';
import { learningApi } from '../../services/learning-api';
import { getOrCreateLearningChildId } from '../../services/learning-entry-service';

type PlayerState = 'intro' | 'question' | 'feedback' | 'pause' | 'complete';
type Question = PublishedLessonResponse['activities'][number]['questions'][number];
function newAttemptId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
      const randomValue = Math.floor(Math.random() * 16);
      return (character === 'x' ? randomValue : (randomValue & 0x3) | 0x8).toString(16);
    })
  );
}

export default function LessonPlayerPage() {
  const { lessonVersionId, childId: routeChildId } = useLocalSearchParams<{
    lessonVersionId: string;
    childId?: string;
  }>();
  const homeHref = '/learn';
  const [childId, setChildId] = useState('');
  const [lesson, setLesson] = useState<PublishedLessonResponse | null>(null);
  const [session, setSession] = useState<StartLearningSessionResponse | null>(null);
  const [state, setState] = useState<PlayerState>('intro');
  const [stateBeforePause, setStateBeforePause] = useState<PlayerState>('intro');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<SubmitAttemptResponse | null>(null);
  const [attemptId, setAttemptId] = useState<string>(newAttemptId);
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isParentGuideOpen, setIsParentGuideOpen] = useState(false);
  const questions = useMemo(
    () => lesson?.activities.flatMap((activity) => activity.questions) ?? [],
    [lesson],
  );
  const question: Question | undefined = questions[questionIndex];

  async function load() {
    setError(false);
    setIsLoading(true);
    try {
      const selectedChildId = routeChildId ?? (await getOrCreateLearningChildId());
      if (!selectedChildId || !lessonVersionId) throw new Error('missing_context');
      setChildId(selectedChildId);
      const loadedLesson = await learningApi.lesson(selectedChildId, lessonVersionId);
      setLesson(loadedLesson);
      const savedSession = await getSavedLearningSession();
      if (
        savedSession?.childId === selectedChildId &&
        savedSession.lessonVersionId === lessonVersionId
      ) {
        const activeSession = await learningApi.start(selectedChildId, lessonVersionId);
        setSession(activeSession);
        const lastQuestionIndex =
          loadedLesson.activities.flatMap((activity) => activity.questions).length - 1;
        setQuestionIndex(
          Math.min(Math.max(savedSession.questionIndex, 0), Math.max(lastQuestionIndex, 0)),
        );
        setAttemptId(savedSession.clientAttemptId);
        setAnswer(savedSession.answer);
        setState('question');
      } else if (savedSession) {
        await clearLearningSession();
      }
    } catch {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [lessonVersionId]);

  async function start() {
    if (!lesson) return;
    setIsSubmitting(true);
    try {
      const activeSession = await learningApi.start(childId, lesson.lessonVersionId);
      setSession(activeSession);
      setState('question');
      await saveLearningSession({
        childId,
        lessonVersionId: lesson.lessonVersionId,
        sessionId: activeSession.sessionId,
        questionIndex,
        clientAttemptId: attemptId,
        answer,
      });
    } catch {
      setError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submit() {
    if (!question || !session || !answer) return;
    setIsSubmitting(true);
    try {
      await saveLearningSession({
        childId,
        lessonVersionId: lesson?.lessonVersionId ?? '',
        sessionId: session.sessionId,
        questionIndex,
        clientAttemptId: attemptId,
        answer,
      });
      setFeedback(
        await learningApi.attempt(session.sessionId, {
          questionId: question.id,
          clientAttemptId: attemptId,
          answer,
          usedHint: false,
        }),
      );
      setState('feedback');
      setError(false);
    } catch {
      setError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function advance() {
    if (feedback && !feedback.isCorrect) {
      setState('question');
      setFeedback(null);
      setAnswer('');
      const nextAttemptId = newAttemptId();
      setAttemptId(nextAttemptId);
      await saveLearningSession({
        childId,
        lessonVersionId: lesson?.lessonVersionId ?? '',
        sessionId: session?.sessionId ?? '',
        questionIndex,
        clientAttemptId: nextAttemptId,
        answer: '',
      });
      return;
    }
    if (questionIndex + 1 < questions.length) {
      setState('question');
      setFeedback(null);
      setAnswer('');
      const nextIndex = questionIndex + 1;
      const nextAttemptId = newAttemptId();
      setQuestionIndex(nextIndex);
      setAttemptId(nextAttemptId);
      await saveLearningSession({
        childId,
        lessonVersionId: lesson?.lessonVersionId ?? '',
        sessionId: session?.sessionId ?? '',
        questionIndex: nextIndex,
        clientAttemptId: nextAttemptId,
        answer: '',
      });
      setIsParentGuideOpen(false);
      return;
    }
    if (!session) return;
    setIsSubmitting(true);
    try {
      await learningApi.complete(session.sessionId);
      await clearLearningSession();
      setState('complete');
    } catch {
      setError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function exitLesson() {
    if (!session) {
      router.replace(homeHref);
      return;
    }
    try {
      await saveLearningSession({
        childId,
        lessonVersionId: lesson?.lessonVersionId ?? '',
        sessionId: session.sessionId,
        questionIndex,
        clientAttemptId: attemptId,
        answer,
      });
      router.replace(homeHref);
    } catch {
      setError(true);
    }
  }

  if (isLoading) return <LoadingState label="Đang mở bài học" />;
  if (error && !lesson) return <ErrorState onRetry={() => void load()} />;
  if (!lesson)
    return (
      <EmptyState
        title="Chưa có bài học"
        description="Bài này chưa được phát hành. Con có thể quay lại sau nhé."
        action={<Button onPress={() => router.back()}>Quay lại</Button>}
      />
    );

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.header}>
        <IconButton
          icon={ArrowLeft}
          accessibilityLabel={state === 'complete' ? 'Về trang Hôm nay' : 'Tạm dừng bài học'}
          onPress={() => {
            if (state === 'complete') {
              router.replace(homeHref);
              return;
            }
            setStateBeforePause(state);
            setState('pause');
          }}
        />
        <View>
          <AppText variant="heading3" accessibilityRole="header">
            {state === 'complete' ? 'Hoàn thành rồi!' : lesson.title}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            {state === 'question' || state === 'feedback'
              ? `Câu ${questionIndex + 1} trong ${questions.length}`
              : 'Bài học Tiếng Việt'}
          </AppText>
        </View>
      </View>
      {error ? (
        <View accessibilityLiveRegion="polite">
          <AppText color={colors.error}>Chưa kết nối được. Hãy thử lại.</AppText>
        </View>
      ) : null}
      {state === 'intro' ? (
        <>
          <LessonIllustration skillCode={lesson.skillCode} />
          <Card tone="green">
            <AppText variant="heading2">Mình sẽ học gì?</AppText>
            <AppText>{lesson.objective}</AppText>
            <AppText variant="caption">
              Khoảng {lesson.estimatedMinutes} phút · Con học theo tốc độ riêng.
            </AppText>
          </Card>
          {lesson.activities
            .filter((activity) => activity.type === 'worked_example')
            .map((activity) => (
              <Card key={activity.id}>
                <AppText variant="label">Ví dụ mẫu</AppText>
                <AppText>{activity.instruction}</AppText>
              </Card>
            ))}
          <Button loading={isSubmitting} onPress={() => void start()}>
            Bắt đầu bài học
          </Button>
        </>
      ) : null}
      {state === 'pause' ? (
        <Card tone="green">
          <AppText variant="heading2" accessibilityRole="header">
            Con muốn nghỉ một chút?
          </AppText>
          <AppText>Bài học sẽ được lưu để con quay lại tiếp tục sau.</AppText>
          <Button onPress={() => setState(stateBeforePause)}>Tiếp tục học</Button>
          <Button variant="secondary" onPress={() => void exitLesson()}>
            Lưu và thoát
          </Button>
        </Card>
      ) : null}
      {state === 'question' && question ? (
        <>
          <View style={styles.progress}>
            <View
              style={[
                styles.progressFill,
                { width: `${((questionIndex + 1) / Math.max(questions.length, 1)) * 100}%` },
              ]}
            />
          </View>
          <AppText variant="heading2" accessibilityRole="header">
            {question.prompt}
          </AppText>
          {question.choices.map((choice) => (
            <View
              key={choice.id}
              style={[styles.choice, answer === choice.label && styles.selected]}
            >
              <Radio
                label={choice.label}
                isSelected={answer === choice.label}
                onSelect={() => setAnswer(choice.label)}
              />
            </View>
          ))}
          <Button loading={isSubmitting} disabled={!answer} onPress={() => void submit()}>
            Kiểm tra
          </Button>
          {question.parentGuide ? (
            <View style={styles.guide}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  isParentGuideOpen
                    ? 'Ẩn gợi ý cho phụ huynh ở câu này'
                    : 'Mở gợi ý cho phụ huynh ở câu này'
                }
                accessibilityState={{ expanded: isParentGuideOpen }}
                onPress={() => setIsParentGuideOpen((value) => !value)}
              >
                <AppText variant="label">
                  {isParentGuideOpen ? 'Ẩn gợi ý cho phụ huynh' : 'Phụ huynh: cùng con tìm căn cứ'}
                </AppText>
              </Pressable>
              {isParentGuideOpen ? <AppText>{question.parentGuide}</AppText> : null}
            </View>
          ) : null}
        </>
      ) : null}
      {state === 'feedback' && feedback ? (
        <Card tone="green">
          <AppText variant="heading2" accessibilityRole="header">
            {feedback.isCorrect ? 'Đúng rồi!' : 'Mình thử lại nhé'}
          </AppText>
          <AppText>{feedback.isCorrect ? feedback.feedback : feedback.hint}</AppText>
          <Button loading={isSubmitting} onPress={() => void advance()}>
            {feedback.isCorrect ? 'Tiếp tục' : 'Thử lại'}
          </Button>
        </Card>
      ) : null}
      {state === 'complete' ? (
        <Card tone="green">
          <AppText variant="heading2" accessibilityRole="header">
            Con đã hoàn thành bài học
          </AppText>
          <AppText>Con đã dành thời gian luyện tập rất tốt.</AppText>
          <Button onPress={() => router.replace(homeHref)}>Về danh sách bài học</Button>
        </Card>
      ) : null}
      {session?.isResumed ? (
        <AppText variant="caption" color={colors.textSecondary}>
          Đã khôi phục phiên học đang dở.
        </AppText>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    padding: spacing[6],
    gap: spacing[4],
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: spacing[12],
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], minHeight: 64 },
  choice: {
    minHeight: 58,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 29,
    padding: spacing[3],
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  progress: { height: 8, backgroundColor: colors.primarySoft, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: colors.primary },
  guide: {
    padding: spacing[4],
    gap: spacing[3],
    backgroundColor: colors.surfaceGreen,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: spacing[4],
  },
});
