import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { HealthResponse } from '@mam-tri-thuc/contracts';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3636',
    timeout: 5000,
  }),
  endpoints: (builder) => ({
    health: builder.query<HealthResponse, void>({
      query: () => '/health',
      transformResponse: (body: unknown) => {
        if (
          typeof body !== 'object' ||
          body === null ||
          !('status' in body) ||
          body.status !== 'ok' ||
          !('service' in body) ||
          body.service !== 'mam-tri-thuc-api'
        )
          throw new Error('Unexpected API response');
        return body as HealthResponse;
      },
    }),
  }),
});
export const { useHealthQuery } = api;
