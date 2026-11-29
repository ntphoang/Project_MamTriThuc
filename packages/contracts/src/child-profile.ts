import type { ChildProfile } from '@mam-tri-thuc/domain';

export type CreateChildProfileRequest = { displayName: string; avatarKey?: string | null };
export type ChildProfileListResponse = { profiles: ChildProfile[] };
export type ChildProfileResponse = { profile: ChildProfile };
export type { ChildProfile };
