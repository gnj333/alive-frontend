import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

type PushTokenBody = paths['/push-tokens']['put']['requestBody']['content']['application/json'];

export async function savePushToken(body: PushTokenBody): Promise<void> {
  const { error } = await apiClient.PUT('/push-tokens', { body });
  if (error) throw toApiError(error, 'Не удалось подключить уведомления');
}
