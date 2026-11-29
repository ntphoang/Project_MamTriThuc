import type { CreateChildProfileRequest } from '@mam-tri-thuc/contracts';
import { ChildProfileRepository } from '../repositories/child-profile-repository.js';

export class ChildProfileService {
  constructor(private readonly repository: ChildProfileRepository) {}
  list(parentId: string) {
    return this.repository.list(parentId);
  }
  create(parentId: string, input: CreateChildProfileRequest) {
    return this.repository.create(parentId, input);
  }
}
