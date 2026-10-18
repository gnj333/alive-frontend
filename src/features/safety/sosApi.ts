import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

export type SosEvent = paths['/sos']['get']['responses'][200]['content']['application/json']['items'][number];
type CloseInput = paths['/sos/{id}']['patch']['requestBody']['content']['application/json'];

export async function listSos(): Promise<SosEvent[]> {
  const { data, error } = await apiClient.GET('/sos');
  if (error || !data) throw toApiError(error, 'Не удалось загрузить SOS');
  return data.items;
}
export async function getSos(id: string): Promise<SosEvent> {
  const { data, error } = await apiClient.GET('/sos/{id}', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось открыть SOS');
  return data;
}
export async function sendSos(): Promise<SosEvent> {
  const { data, error } = await apiClient.POST('/sos');
  if (error || !data) throw toApiError(error, 'Не удалось отправить SOS');
  return data;
}
export async function closeSos(id: string, state: CloseInput['state']): Promise<SosEvent> {
  const { data, error } = await apiClient.PATCH('/sos/{id}', { params: { path: { id } }, body: { state } });
  if (error || !data) throw toApiError(error, 'Не удалось завершить SOS');
  return data;
}
