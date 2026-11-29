import { childProfileApi } from './child-profile-api';

export async function getOrCreateLearningChildId() {
  const { profiles } = await childProfileApi.list();
  const activeChild = profiles.find((profile) => profile.profileStatus === 'active');
  if (activeChild) return activeChild.id;

  if (profiles.length > 0) {
    throw new Error('Không có hồ sơ học đang hoạt động.');
  }

  const { profile } = await childProfileApi.create({
    displayName: 'Người học',
    avatarKey: 'seedling',
  });
  return profile.id;
}
