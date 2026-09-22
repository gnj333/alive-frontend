import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

export type MyProfile = paths['/users/me']['get']['responses'][200]['content']['application/json'];
export type ViewedUserProfile = paths['/users/{id}']['get']['responses'][200]['content']['application/json'];
export type UpdateProfileInput = paths['/users/me']['patch']['requestBody']['content']['application/json'];

export type AvatarUpload = {
  uri: string;
  name: string;
  type: string;
  file?: Blob;
};

export async function getMyProfile(): Promise<MyProfile> {
  const { data, error } = await apiClient.GET('/users/me');
  if (error || !data) throw toApiError(error, 'Не удалось загрузить профиль');
  return data;
}

export async function getUserProfile(userId: string): Promise<ViewedUserProfile> {
  const { data, error } = await apiClient.GET('/users/{id}', { params: { path: { id: userId } } });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить профиль пользователя');
  return data;
}

export async function updateMyProfile(input: UpdateProfileInput): Promise<MyProfile> {
  const { data, error } = await apiClient.PATCH('/users/me', { body: input });
  if (error || !data) throw toApiError(error, 'Не удалось сохранить профиль');
  return data;
}

export async function uploadMyAvatar(input: AvatarUpload): Promise<MyProfile> {
  const formData = new FormData();
  const file = input.file ?? ({ uri: input.uri, name: input.name, type: input.type } as unknown as Blob);
  formData.append('avatar', file, input.name);
  const { data, error } = await apiClient.POST('/users/me/avatar', {
    body: { avatar: input.uri },
    bodySerializer: () => formData,
  });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить аватар');
  return data;
}
