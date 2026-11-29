import type {
  ChildProfileListResponse,
  ChildProfileResponse,
  CreateChildProfileRequest,
} from '@mam-tri-thuc/contracts';
import { supabaseClient } from './supabase-client';

const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

async function request<T>(method: 'GET' | 'POST', body?: CreateChildProfileRequest) {
  const token = (await supabaseClient?.auth.getSession())?.data.session?.access_token;
  if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
  const response = await fetch(`${apiUrl}/v1/children`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new Error('Không thể tải hồ sơ học. Vui lòng thử lại.');
  return (await response.json()) as T;
}

export const childProfileApi = {
  list: () => request<ChildProfileListResponse>('GET'),
  create: (input: CreateChildProfileRequest) => request<ChildProfileResponse>('POST', input),
};
