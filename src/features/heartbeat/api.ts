import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

export type Heartbeat = paths['/users/{id}/heartbeat']['get']['responses'][200]['content']['application/json'];
export type HeartbeatInput = paths['/heartbeat']['put']['requestBody']['content']['application/json'];

export async function sendHeartbeat(input: HeartbeatInput) {
  const { data, error } = await apiClient.PUT('/heartbeat', { body: input });
  if (error || !data) throw toApiError(error, 'Не удалось обновить активность');
  return data;
}

export async function getHeartbeat(id: string) {
  const { data, error } = await apiClient.GET('/users/{id}/heartbeat', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить активность');
  return data;
}
