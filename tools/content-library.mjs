import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

export async function loadContent(root) {
  const subject = await readJson(join(root, 'subject.json'));
  const skillGroups = await readJson(join(root, 'skill-groups.json'));
  const skills = await readJson(join(root, 'skills.json'));
  const media = await readJson(join(root, 'media-manifest.json'));
  const pathFiles = (await readdir(join(root, 'paths'))).filter((name) => name.endsWith('.json'));
  const lessonFiles = (await readdir(join(root, 'lessons'))).filter((name) =>
    name.endsWith('.json'),
  );
  const paths = await Promise.all(pathFiles.map((name) => readJson(join(root, 'paths', name))));
  const lessons = await Promise.all(
    lessonFiles.map(async (name) => ({
      file: name,
      value: await readJson(join(root, 'lessons', name)),
    })),
  );
  return { subject, skillGroups, skills, media, paths, lessons };
}

export function validateContent(content) {
  const errors = [];
  const codes = new Map();
  const addCode = (code, location) => {
    if (typeof code !== 'string' || code.trim() === '') {
      errors.push(`${location}: code is required`);
      return;
    }
    const previous = codes.get(code);
    if (previous) errors.push(`${location}: duplicate code ${code} (also in ${previous})`);
    else codes.set(code, location);
  };

  addCode(content.subject.code, 'subject');
  const groupCodes = new Set();
  for (const group of content.skillGroups.groups ?? []) {
    addCode(group.code, `skill-group:${group.code ?? '?'}`);
    groupCodes.add(group.code);
    if (!group.title || !group.description)
      errors.push(`skill-group:${group.code}: title and description are required`);
  }
  const skillCodes = new Set();
  for (const skill of content.skills.skills ?? []) {
    addCode(skill.code, `skill:${skill.code ?? '?'}`);
    skillCodes.add(skill.code);
    if (!groupCodes.has(skill.groupCode))
      errors.push(`skill:${skill.code}: missing group ${skill.groupCode}`);
    if (!skill.title || !skill.description)
      errors.push(`skill:${skill.code}: title and description are required`);
  }
  const prerequisiteGraph = new Map();
  for (const skill of content.skills.skills ?? []) {
    const prerequisiteSkillCodes = skill.prerequisiteSkillCodes ?? [];
    prerequisiteGraph.set(skill.code, prerequisiteSkillCodes);
    for (const prerequisiteSkillCode of prerequisiteSkillCodes) {
      if (prerequisiteSkillCode === skill.code)
        errors.push(`skill:${skill.code}: cannot require itself`);
      else if (!skillCodes.has(prerequisiteSkillCode))
        errors.push(`skill:${skill.code}: missing prerequisite ${prerequisiteSkillCode}`);
    }
  }
  const visitedSkills = new Set();
  const activeSkills = new Set();
  const visitSkill = (skillCode) => {
    if (activeSkills.has(skillCode)) {
      errors.push(`skill:${skillCode}: prerequisite cycle detected`);
      return;
    }
    if (visitedSkills.has(skillCode)) return;
    activeSkills.add(skillCode);
    for (const prerequisiteSkillCode of prerequisiteGraph.get(skillCode) ?? [])
      visitSkill(prerequisiteSkillCode);
    activeSkills.delete(skillCode);
    visitedSkills.add(skillCode);
  };
  for (const skillCode of skillCodes) visitSkill(skillCode);
  for (const path of content.paths) {
    addCode(path.code, `path:${path.code ?? '?'}`);
    for (const skillCode of path.skillCodes ?? [])
      if (!skillCodes.has(skillCode)) errors.push(`path:${path.code}: missing skill ${skillCode}`);
  }

  const mediaCodes = new Set((content.media.assets ?? []).map((asset) => asset.code));
  for (const asset of content.media.assets ?? []) {
    addCode(asset.code, `media:${asset.code ?? '?'}`);
    if (!asset.altText) errors.push(`media:${asset.code}: altText is required`);
    if (!asset.rights || !asset.source)
      errors.push(`media:${asset.code}: rights and source are required`);
  }

  for (const { file, value: lesson } of content.lessons) {
    const location = `lesson:${file}`;
    addCode(lesson.code, location);
    for (const field of [
      'schemaVersion',
      'locale',
      'status',
      'skillCode',
      'level',
      'estimatedMinutes',
      'title',
      'objective',
      'prerequisites',
      'activities',
      'parentGuidance',
      'metadata',
    ]) {
      if (lesson[field] === undefined || lesson[field] === null)
        errors.push(`${location}: ${field} is required`);
    }
    if (!skillCodes.has(lesson.skillCode))
      errors.push(`${location}: missing skill ${lesson.skillCode}`);
    if (lesson.estimatedMinutes < 5 || lesson.estimatedMinutes > 15)
      errors.push(`${location}: estimatedMinutes must be between 5 and 15`);
    if (
      !Array.isArray(lesson.activities) ||
      lesson.activities.length < 3 ||
      lesson.activities.length > 7
    )
      errors.push(`${location}: activities must contain 3 to 7 items`);
    if (lesson.status === 'published' && !lesson.metadata?.reviewer)
      errors.push(`${location}: published content requires a reviewer`);

    let practiceQuestions = 0;
    for (const activity of lesson.activities ?? []) {
      addCode(`${lesson.code}:${activity.code}`, `${location}/activity:${activity.code ?? '?'}`);
      if (!activity.type || !activity.instruction)
        errors.push(`${location}/activity:${activity.code}: type and instruction are required`);
      for (const mediaCode of activity.mediaCodes ?? [])
        if (!mediaCodes.has(mediaCode))
          errors.push(`${location}/activity:${activity.code}: missing media ${mediaCode}`);
      for (const question of activity.questions ?? []) {
        practiceQuestions += 1;
        addCode(`${lesson.code}:${question.code}`, `${location}/question:${question.code ?? '?'}`);
        if (
          !question.prompt ||
          !question.answer ||
          !question.correctFeedback ||
          !question.wrongHint
        )
          errors.push(
            `${location}/question:${question.code}: answer rule and feedback are required`,
          );
        if (typeof question.parentGuide !== 'string' || question.parentGuide.trim() === '')
          errors.push(`${location}/question:${question.code}: parentGuide is required`);
        if (!Array.isArray(question.choices) || question.choices.length < 2)
          errors.push(`${location}/question:${question.code}: at least two choices are required`);
        if (new Set(question.choices).size !== question.choices.length)
          errors.push(`${location}/question:${question.code}: duplicate choices are not allowed`);
        if (!question.choices?.includes(question.answer))
          errors.push(`${location}/question:${question.code}: answer must match one choice`);
      }
    }
    if (practiceQuestions < 3 || practiceQuestions > 5)
      errors.push(`${location}: practice questions must contain 3 to 5 items`);
  }
  return errors;
}

export function buildImportPlan(content) {
  return {
    mode: 'dry-run',
    publicationChanges: [],
    upserts: {
      subjects: [content.subject.code],
      skillGroups: content.skillGroups.groups.map((group) => group.code),
      skills: content.skills.skills.map((skill) => skill.code),
      learningPaths: content.paths.map((path) => path.code),
      lessons: content.lessons.map(({ value }) => ({
        code: value.code,
        version: value.metadata.version,
        status: value.status,
      })),
      mediaAssets: content.media.assets.map((asset) => asset.code),
    },
  };
}
