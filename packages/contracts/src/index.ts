export interface HealthResponse {
  status: 'ok';
  service: 'mam-tri-thuc-api';
}

export interface ApiErrorResponse {
  error: { code: string; message: string; requestId?: string };
}
