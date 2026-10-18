import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

export type StatusView = paths['/statuses/{id}/views']['get']['responses'][200]['content']['application/json']['items'][number];
export type StatusViewList = paths['/statuses/{id}/views']['get']['responses'][200]['content']['application/json'];

export async function recordStatusView(statusId: string): Promise<void> {
  const { data, error } = await apiClient.POST('/statuses/{id}/view', { params: { path: { id: statusId } } });
  if (error || !data) throw toApiError(error, 'Не удалось сохранить просмотр');
}

export async function getStatusViews(statusId: string): Promise<StatusViewList> {
  const { data, error } = await apiClient.GET('/statuses/{id}/views', { params: { path: { id: statusId } } });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить просмотры');
  return data;
}
