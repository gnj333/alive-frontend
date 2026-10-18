import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

type CreateOperation = paths['/statuses']['post'];
type StatusOperation = paths['/statuses/{id}']['get'];
type UpdateOperation = paths['/statuses/{id}']['patch'];
type DeleteOperation = paths['/statuses/{id}']['delete'];
type UserStatusesOperation = paths['/users/{id}/statuses']['get'];

export type Status = StatusOperation['responses'][200]['content']['application/json'];
export type StatusActivityType = NonNullable<Status['activityType']>;
export type StatusImageUpload = { uri: string; name: string; type: string; file?: Blob };
export type StatusMetadata = {
  text?: string | null;
  emoji?: string | null;
  mood?: string | null;
  activityType?: StatusActivityType | null;
  visibilityGroupIds?: string[];
};
export type CreateStatusInput = StatusMetadata & { visibilityGroupIds: string[]; image?: StatusImageUpload };
export type UpdateStatusInput = StatusMetadata & {
  statusId: string;
  imageAction: 'retain' | 'remove' | 'replace';
  image?: StatusImageUpload;
};

function statusFormData(metadata: StatusMetadata & { imageAction?: UpdateStatusInput['imageAction'] }, image?: StatusImageUpload) {
  const formData = new FormData();
  formData.append('metadata', JSON.stringify(metadata));
  if (image) {
    const file = image.file ?? ({ uri: image.uri, name: image.name, type: image.type } as unknown as Blob);
    formData.append('image', file, image.name);
  }
  return formData;
}

export async function createStatus({ image, ...metadata }: CreateStatusInput): Promise<Status> {
  const body: CreateOperation['requestBody']['content']['multipart/form-data'] = {
    metadata: JSON.stringify(metadata),
    ...(image ? { image: image.uri } : {}),
  };
  const { data, error } = await apiClient.POST('/statuses', {
    body,
    bodySerializer: () => statusFormData(metadata, image),
  });
  if (error || !data) throw toApiError(error, 'Не удалось создать статус');
  return data;
}

export async function getStatus(id: string): Promise<Status> {
  const { data, error } = await apiClient.GET('/statuses/{id}', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить статус');
  return data;
}

export async function getUserStatuses(userId: string): Promise<UserStatusesOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.GET('/users/{id}/statuses', { params: { path: { id: userId } } });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить статусы');
  return data;
}

export async function updateStatus({ statusId, image, ...metadata }: UpdateStatusInput): Promise<Status> {
  const body: UpdateOperation['requestBody']['content']['multipart/form-data'] = {
    metadata: JSON.stringify(metadata),
    ...(image ? { image: image.uri } : {}),
  };
  const { data, error } = await apiClient.PATCH('/statuses/{id}', {
    params: { path: { id: statusId } },
    body,
    bodySerializer: () => statusFormData(metadata, image),
  });
  if (error || !data) throw toApiError(error, 'Не удалось сохранить статус');
  return data;
}

export async function deleteStatus(statusId: string): Promise<void> {
  const { data, error } = await apiClient.DELETE('/statuses/{id}', { params: { path: { id: statusId } } });
  if (error || !data) throw toApiError(error, 'Не удалось удалить статус');
}
