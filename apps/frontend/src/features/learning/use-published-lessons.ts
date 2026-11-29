import type { PublishedLessonSummary } from '@mam-tri-thuc/contracts';
import { useEffect, useState } from 'react';
import { getOrCreateLearningChildId } from '../../services/learning-entry-service';
import { learningApi } from '../../services/learning-api';

export function usePublishedLessons() {
  const [childId, setChildId] = useState<string>();
  const [lessons, setLessons] = useState<PublishedLessonSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  async function reload() {
    setIsLoading(true);
    setIsError(false);
    try {
      const nextChildId = await getOrCreateLearningChildId();
      setChildId(nextChildId);
      const result = await learningApi.lessons(nextChildId);
      setLessons(result.lessons);
    } catch {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  return { childId, lessons, isLoading, isError, reload };
}
