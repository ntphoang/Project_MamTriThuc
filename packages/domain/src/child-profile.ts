export type ChildProfile = {
  id: string;
  parentId: string;
  displayName: string;
  profileStatus: 'active' | 'archived' | 'pending_deletion' | 'deleted';
  createdAt: string;
};
