import type { PublishedLessonSummary, SkillProgressResponse } from '@mam-tri-thuc/contracts';
import { useEffect, useState } from 'react';
import { getOrCreateLearningChildId } from '../../services/learning-entry-service';
import { learningApi } from '../../services/learning-api';
import { getSavedLearningSession } from '../../services/learning-session-storage';

type HomeData = {
  childId: string;
  featuredLesson?: PublishedLessonSummary;
  isResuming: boolean;
  completedSessions: number;
  learnedSkills: number;
  hasPublishedLessons: boolean;
};

function selectHomeContent(
  childId: string,
  lessons: PublishedLessonSummary[],
  progress: SkillProgressResponse,
  savedSession: Awaited<ReturnType<typeof getSavedLearningSession>>,
): HomeData {
  const completedSessions = progress.skills.reduce(
    (total, skill) => total + skill.completedSessions,
    0,
  );
  const resumedLesson =
    savedSession?.childId === childId
      ? lessons.find((lesson) => lesson.lessonVersionId === savedSession.lessonVersionId)
      : undefined;

  return {
    childId,
    featuredLesson: resumedLesson ?? (completedSessions === 0 ? lessons[0] : undefined),
    isResuming: Boolean(resumedLesson),
    completedSessions,
    learnedSkills: progress.skills.filter((skill) => skill.completedSessions > 0).length,
    hasPublishedLessons: lessons.length > 0,
  };
}

export function useLearningHome() {
  const [data, setData] = useState<HomeData>();
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  async function reload() {
    setIsLoading(true);
    setIsError(false);
    try {
      const childId = await getOrCreateLearningChildId();
      const [lessonList, progress, savedSession] = await Promise.all([
        learningApi.lessons(childId),
        learningApi.progress(childId),
        getSavedLearningSession(),
      ]);
      setData(selectHomeContent(childId, lessonList.lessons, progress, savedSession));
    } catch {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  return { data, isLoading, isError, reload };
}
