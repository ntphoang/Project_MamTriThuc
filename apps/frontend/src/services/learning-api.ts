import type {
  CompleteLearningSessionResponse,
  PublishedLessonResponse,
  PublishedLessonListResponse,
  StartLearningSessionResponse,
  SubmitAttemptResponse,
  SkillProgressResponse,
} from '@mam-tri-thuc/contracts';
import { supabaseClient } from './supabase-client';

const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export class LearningApiError extends Error {
  constructor(readonly status: number) {
    super('Không tải được bài học. Vui lòng thử lại.');
  }
}

async function request<T>(path: string, options: RequestInit = {}) {
  const accessToken = (await supabaseClient?.auth.getSession())?.data.session?.access_token;
  if (!accessToken) throw new Error('Phiên đăng nhập đã hết hạn.');
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  if (!response.ok) throw new LearningApiError(response.status);
  return (await response.json()) as T;
}

export const learningApi = {
  lessons: (childId: string) =>
    request<PublishedLessonListResponse>(`/v1/children/${childId}/lessons`),
  progress: (childId: string) => request<SkillProgressResponse>(`/v1/children/${childId}/progress`),
  lesson: (childId: string, lessonVersionId: string) =>
    request<PublishedLessonResponse>(
      `/v1/lessons/${lessonVersionId}?childId=${encodeURIComponent(childId)}`,
    ),
  start: (childId: string, lessonVersionId: string) =>
    request<StartLearningSessionResponse>('/v1/learning-sessions', {
      method: 'POST',
      body: JSON.stringify({ childId, lessonVersionId }),
    }),
  attempt: (
    sessionId: string,
    input: { questionId: string; clientAttemptId: string; answer: string; usedHint: boolean },
  ) =>
    request<SubmitAttemptResponse>(`/v1/learning-sessions/${sessionId}/attempts`, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  complete: (sessionId: string) =>
    request<CompleteLearningSessionResponse>(`/v1/learning-sessions/${sessionId}/complete`, {
      method: 'POST',
    }),
};
