export const lessonStatuses = ['draft', 'in_review', 'published', 'archived'] as const;
export type LessonStatus = (typeof lessonStatuses)[number];

export const lessonLevels = ['basic', 'practice', 'reinforcement', 'advanced'] as const;
export type LessonLevel = (typeof lessonLevels)[number];

export const progressStages = [
  'getting_started',
  'practicing',
  'reinforcing',
  'ready_to_advance',
] as const;
export type ProgressStage = (typeof progressStages)[number];

export type PublishedLessonSummary = {
  lessonId: string;
  lessonVersionId: string;
  code: string;
  skillCode: string;
  skillName: string;
  skillDescription: string;
  level: LessonLevel;
  estimatedMinutes: number;
  title: string;
  objective: string;
};

export type SkillProgress = {
  childId: string;
  skillId: string;
  stage: ProgressStage;
  completedSessions: number;
  stableCorrectSessions: number;
  updatedAt: string;
};
