import { apiClient } from '@/lib/api-client';
import type { AbpApplicationConfiguration } from './types';

/**
 * Fetch ABP's application configuration, which carries the current user and
 * the granted permission policies for the authenticated session.
 */
export async function fetchApplicationConfiguration(): Promise<AbpApplicationConfiguration> {
  const { data } = await apiClient.get<AbpApplicationConfiguration>(
    '/abp/application-configuration',
  );
  return data;
}
