import type { ProgressStage, PublishedLessonSummary } from '@mam-tri-thuc/domain';

export type PublishedLessonListResponse = {
  lessons: PublishedLessonSummary[];
};

export type StartLearningSessionRequest = {
  childId: string;
  lessonVersionId: string;
};

export type StartLearningSessionResponse = {
  sessionId: string;
  lessonVersionId: string;
  status: 'active';
  isResumed: boolean;
};

export type SubmitAttemptRequest = {
  questionId: string;
  clientAttemptId: string;
  answer: unknown;
  usedHint: boolean;
};

export type SubmitAttemptResponse = {
  attemptId: string;
  isCorrect: boolean;
  isDuplicate: boolean;
  feedback: string;
  hint: string | null;
};

export type CompleteLearningSessionResponse = {
  sessionId: string;
  status: 'completed';
  progressStage: ProgressStage;
};

export type SkillProgressResponse = {
  childId: string;
  skills: Array<{
    skillId: string;
    skillCode: string;
    skillName: string;
    skillDescription: string;
    stage: ProgressStage;
    completedSessions: number;
  }>;
};

export type PublishedLessonResponse = PublishedLessonSummary & {
  activities: Array<{
    id: string;
    code: string;
    type: string;
    position: number;
    instruction: string;
    questions: Array<{
      id: string;
      code: string;
      prompt: string;
      parentGuide: string | null;
      choices: Array<{ id: string; code: string; label: string }>;
    }>;
  }>;
};

export type { ProgressStage, PublishedLessonSummary };
