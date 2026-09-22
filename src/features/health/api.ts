import { apiClient } from '@/shared/api/client';

export async function getHealth() {
  const { data, error } = await apiClient.GET('/health');

  if (error) {
    throw new Error('Backend health check failed');
  }

  return data;
}
