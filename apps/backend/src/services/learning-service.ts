import type { StartLearningSessionRequest, SubmitAttemptRequest } from '@mam-tri-thuc/contracts';
import { LearningRepository } from '../repositories/learning-repository.js';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function requireUuid(value: string, field: string) {
  if (!uuidPattern.test(value)) throw new Error(`invalid_${field}`);
}

export class LearningService {
  constructor(private readonly repository: LearningRepository) {}

  async publishedLessons(childId: string) {
    requireUuid(childId, 'child_id');
    const result = await this.repository.publishedLessons(childId);
    const metadata = await this.repository.skillMetadata([
      ...new Set(result.lessons.map((lesson) => lesson.skillCode)),
    ]);
    const byCode = new Map(metadata.map((skill) => [skill.code, skill]));
    return {
      ...result,
      lessons: result.lessons.map((lesson) => {
        const skill = byCode.get(lesson.skillCode);
        if (!skill?.name || !skill.description) throw new Error('missing_skill_metadata');
        return { ...lesson, skillName: skill.name, skillDescription: skill.description };
      }),
    };
  }

  async lesson(childId: string, lessonVersionId: string) {
    requireUuid(childId, 'child_id');
    requireUuid(lessonVersionId, 'lesson_version_id');
    const lesson = await this.repository.publishedLesson(childId, lessonVersionId);
    const [skill] = await this.repository.skillMetadata([lesson.skillCode]);
    if (!skill?.name || !skill.description) throw new Error('missing_skill_metadata');
    return { ...lesson, skillName: skill.name, skillDescription: skill.description };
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

  async progress(childId: string) {
    requireUuid(childId, 'child_id');
    const result = await this.repository.progress(childId);
    const metadata = await this.repository.skillMetadata([
      ...new Set(result.skills.map((skill) => skill.skillCode)),
    ]);
    const byCode = new Map(metadata.map((skill) => [skill.code, skill]));
    return {
      ...result,
      skills: result.skills.map((skill) => {
        const detail = byCode.get(skill.skillCode);
        if (!detail?.name || !detail.description) throw new Error('missing_skill_metadata');
        return { ...skill, skillName: detail.name, skillDescription: detail.description };
      }),
    };
  }
}
