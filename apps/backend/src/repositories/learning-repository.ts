import type {
  CompleteLearningSessionResponse,
  PublishedLessonResponse,
  PublishedLessonListResponse,
  SkillProgressResponse,
  StartLearningSessionResponse,
  SubmitAttemptRequest,
  SubmitAttemptResponse,
} from '@mam-tri-thuc/contracts';
import { supabaseRestRequest } from '../integrations/supabase-rest.js';

export class LearningRepository {
  constructor(private readonly accessToken: string) {}

  private async rpc<T>(name: string, body: Record<string, unknown>) {
    return supabaseRestRequest<T>(
      `rpc/${name}`,
      { method: 'POST', body: JSON.stringify(body) },
      this.accessToken,
    );
  }

  async skillMetadata(skillCodes: string[]) {
    if (skillCodes.length === 0) return [];
    const filter = skillCodes.map((code) => `"${code.replaceAll('"', '')}"`).join(',');
    return supabaseRestRequest<Array<{ code: string; name: string; description: string | null }>>(
      `skills?select=code,name,description&is_active=eq.true&code=in.(${encodeURIComponent(filter)})`,
      { method: 'GET' },
      this.accessToken,
    );
  }

  async publishedLessons(childId: string): Promise<PublishedLessonListResponse> {
    const lessons = await this.rpc<PublishedLessonListResponse>('get_child_published_lessons', {
      target_child_id: childId,
      raw_device_token: null,
    });
    return lessons;
  }

  async publishedLesson(childId: string, lessonVersionId: string) {
    return this.rpc<PublishedLessonResponse>('get_published_lesson', {
      target_child_id: childId,
      target_lesson_version_id: lessonVersionId,
      raw_device_token: null,
    });
  }

  async startSession(childId: string, lessonVersionId: string) {
    return this.rpc<StartLearningSessionResponse>('start_learning_session', {
      target_child_id: childId,
      target_lesson_version_id: lessonVersionId,
      raw_device_token: null,
    });
  }

  async submitAttempt(sessionId: string, input: SubmitAttemptRequest) {
    return this.rpc<SubmitAttemptResponse>('submit_learning_attempt', {
      target_session_id: sessionId,
      target_question_id: input.questionId,
      target_client_attempt_id: input.clientAttemptId,
      submitted_answer: input.answer,
      used_hint: input.usedHint,
      raw_device_token: null,
    });
  }

  async completeSession(sessionId: string) {
    return this.rpc<CompleteLearningSessionResponse>('complete_learning_session', {
      target_session_id: sessionId,
      raw_device_token: null,
    });
  }

  async progress(childId: string): Promise<SkillProgressResponse> {
    return this.rpc<SkillProgressResponse>('get_child_skill_progress', {
      target_child_id: childId,
      raw_device_token: null,
    });
  }
}
