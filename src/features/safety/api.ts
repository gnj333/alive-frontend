import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

type ListOperation = paths['/safe-walks']['get'];
type StartOperation = paths['/safe-walks']['post'];
export type SafeWalk = ListOperation['responses'][200]['content']['application/json']['items'][number];
export type StartSafeWalkInput = StartOperation['requestBody']['content']['application/json'];

export async function listSafeWalks(): Promise<SafeWalk[]> {
  const { data, error } = await apiClient.GET('/safe-walks');
  if (error || !data) throw toApiError(error, 'Не удалось загрузить прогулки');
  return data.items;
}

export async function getSafeWalk(id: string): Promise<SafeWalk> {
  const { data, error } = await apiClient.GET('/safe-walks/{id}', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось открыть прогулку');
  return data;
}

export async function startSafeWalk(input: StartSafeWalkInput): Promise<SafeWalk> {
  const { data, error } = await apiClient.POST('/safe-walks', { body: input });
  if (error || !data) throw toApiError(error, 'Не удалось начать прогулку');
  return data;
}

export async function finishSafeWalk(id: string): Promise<SafeWalk> {
  const { data, error } = await apiClient.POST('/safe-walks/{id}/finish', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось завершить прогулку');
  return data;
}
