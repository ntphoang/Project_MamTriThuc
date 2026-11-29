import type { StartLearningSessionRequest, SubmitAttemptRequest } from '@mam-tri-thuc/contracts';
import { LearningRepository } from '../repositories/learning-repository.js';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function requireUuid(value: string, field: string) {
  if (!uuidPattern.test(value)) throw new Error(`invalid_${field}`);
}

export class LearningService {
  constructor(private readonly repository: LearningRepository) {}

  publishedLessons(childId: string) {
    requireUuid(childId, 'child_id');
    return this.repository.publishedLessons(childId);
  }

  lesson(childId: string, lessonVersionId: string) {
    requireUuid(childId, 'child_id');
    requireUuid(lessonVersionId, 'lesson_version_id');
    return this.repository.publishedLesson(childId, lessonVersionId);
  }

  start(input: StartLearningSessionRequest) {
    requireUuid(input.childId, 'child_id');
    requireUuid(input.lessonVersionId, 'lesson_version_id');
    return this.repository.startSession(input.childId, input.lessonVersionId);
  }

  attempt(sessionId: string, input: SubmitAttemptRequest) {
    requireUuid(sessionId, 'session_id');
    requireUuid(input.questionId, 'question_id');
    requireUuid(input.clientAttemptId, 'client_attempt_id');
    return this.repository.submitAttempt(sessionId, input);
  }

  complete(sessionId: string) {
    requireUuid(sessionId, 'session_id');
    return this.repository.completeSession(sessionId);
  }

  progress(childId: string) {
    requireUuid(childId, 'child_id');
    return this.repository.progress(childId);
  }
}
