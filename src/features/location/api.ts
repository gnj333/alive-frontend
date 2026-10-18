import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

export type Location = paths['/location']['put']['responses'][200]['content']['application/json'];
export type MapLocation = paths['/locations']['get']['responses'][200]['content']['application/json']['items'][number];
export type LocationInput = paths['/location']['put']['requestBody']['content']['application/json'];
export type SharingMode = paths['/location/sharing']['put']['requestBody']['content']['application/json']['mode'];
export type Sharing = paths['/location/sharing']['get']['responses'][200]['content']['application/json'];

export async function getSharing() {
  const { data, error } = await apiClient.GET('/location/sharing');
  if (error || !data) throw toApiError(error, 'Не удалось получить режим передачи');
  return data;
}

export async function setSharing(mode: SharingMode) {
  const { data, error } = await apiClient.PUT('/location/sharing', { body: { mode } });
  if (error || !data) throw toApiError(error, 'Не удалось изменить режим передачи');
  return data;
}

export async function getLocations() {
  const { data, error } = await apiClient.GET('/locations');
  if (error || !data) throw toApiError(error, 'Не удалось получить настройки геолокации');
  return data;
}

export async function putLocation(input: LocationInput) {
  const { data, error } = await apiClient.PUT('/location', { body: input });
  if (error || !data) throw toApiError(error, 'Не удалось отправить местоположение');
  return data;
}

export async function deleteLocation() {
  const { data, error } = await apiClient.DELETE('/location');
  if (error || !data) throw toApiError(error, 'Не удалось выключить передачу местоположения');
  return data;
}
