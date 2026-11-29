import type { CreateChildProfileRequest } from '@mam-tri-thuc/contracts';
import { supabaseRestRequest } from '../integrations/supabase-rest.js';

type Row = Record<string, unknown>;
function toProfile(row: Row) {
  return {
    id: String(row.id),
    parentId: String(row.parent_id),
    displayName: String(row.display_name),
    profileStatus: String(row.profile_status),
    createdAt: String(row.created_at),
  };
}

export class ChildProfileRepository {
  constructor(private readonly accessToken: string) {}

  async list(parentId: string) {
    const rows = await supabaseRestRequest<Row[]>(
      `child_profiles?parent_id=eq.${encodeURIComponent(parentId)}&profile_status=neq.deleted&order=created_at.asc`,
      {},
      this.accessToken,
    );
    return rows.map(toProfile);
  }

  async create(parentId: string, input: CreateChildProfileRequest) {
    await supabaseRestRequest(
      'parent_profiles',
      {
        method: 'POST',
        headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
        body: JSON.stringify({ id: parentId, role: 'parent' }),
      },
      this.accessToken,
    );
    const rows = await supabaseRestRequest<Row[]>(
      'child_profiles',
      {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          parent_id: parentId,
          display_name: input.displayName,
          avatar_key: input.avatarKey ?? null,
        }),
      },
      this.accessToken,
    );
    if (!rows[0]) throw new Error('profile_create_failed');
    return toProfile(rows[0]);
  }
}
