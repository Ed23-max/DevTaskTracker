import { useMemo } from 'react';
import type { AxiosRequestConfig } from 'axios';
import { apiClient } from './api-client';

/**
 * Typed wrapper around the shared axios instance. Returns thin helpers that
 * resolve directly to the response body, which pairs cleanly with TanStack
 * Query's `queryFn` / `mutationFn`.
 */
export function useApi() {
  return useMemo(
    () => ({
      get: <T>(url: string, config?: AxiosRequestConfig) =>
        apiClient.get<T>(url, config).then((r) => r.data),
      post: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
        apiClient.post<T>(url, body, config).then((r) => r.data),
      put: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
        apiClient.put<T>(url, body, config).then((r) => r.data),
      patch: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
        apiClient.patch<T>(url, body, config).then((r) => r.data),
      delete: <T>(url: string, config?: AxiosRequestConfig) =>
        apiClient.delete<T>(url, config).then((r) => r.data),
      client: apiClient,
    }),
    [],
  );
}
