import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

type GroupsOperation = paths['/groups']['get'];
type CreateGroupOperation = paths['/groups']['post'];
type GroupOperation = paths['/groups/{id}']['get'];
type UpdateGroupOperation = paths['/groups/{id}']['patch'];
type DeleteGroupOperation = paths['/groups/{id}']['delete'];
type MembersOperation = paths['/groups/{id}/members']['get'];
type AddMemberOperation = paths['/groups/{id}/members/{userId}']['put'];
type RemoveMemberOperation = paths['/groups/{id}/members/{userId}']['delete'];

export type Group = GroupOperation['responses'][200]['content']['application/json'];
export type GroupKind = Group['kind'];
export type GroupPermissions = Group['permissions'];
export type CreateGroupInput = CreateGroupOperation['requestBody']['content']['application/json'];
type UpdateGroupInput = UpdateGroupOperation['requestBody']['content']['application/json'];
export type RenameGroupInput = { name: NonNullable<UpdateGroupInput['name']> };
export type GroupMember = MembersOperation['responses'][200]['content']['application/json']['items'][number];

export async function getGroups(): Promise<GroupsOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.GET('/groups');
  if (error || !data) throw toApiError(error, 'Не удалось загрузить группы');
  return data;
}

export async function createGroup(input: CreateGroupInput): Promise<Group> {
  const { data, error } = await apiClient.POST('/groups', { body: input });
  if (error || !data) throw toApiError(error, 'Не удалось создать группу');
  return data;
}

export async function getGroup(id: GroupOperation['parameters']['path']['id']): Promise<Group> {
  const { data, error } = await apiClient.GET('/groups/{id}', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить группу');
  return data;
}

export async function renameGroup(id: UpdateGroupOperation['parameters']['path']['id'], input: RenameGroupInput): Promise<Group> {
  const { data, error } = await apiClient.PATCH('/groups/{id}', { params: { path: { id } }, body: input });
  if (error || !data) throw toApiError(error, 'Не удалось переименовать группу');
  return data;
}

export async function updateGroupPermissions(
  id: UpdateGroupOperation['parameters']['path']['id'],
  permissions: GroupPermissions,
): Promise<Group> {
  const { data, error } = await apiClient.PATCH('/groups/{id}', {
    params: { path: { id } },
    body: { permissions },
  });
  if (error || !data) throw toApiError(error, 'Не удалось сохранить настройки приватности');
  return data;
}

export async function deleteGroup(id: DeleteGroupOperation['parameters']['path']['id']): Promise<void> {
  const { data, error } = await apiClient.DELETE('/groups/{id}', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось удалить группу');
}

export async function getGroupMembers(id: MembersOperation['parameters']['path']['id']): Promise<MembersOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.GET('/groups/{id}/members', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить участников');
  return data;
}

export async function addGroupMember(id: AddMemberOperation['parameters']['path']['id'], userId: AddMemberOperation['parameters']['path']['userId']): Promise<GroupMember> {
  const { data, error } = await apiClient.PUT('/groups/{id}/members/{userId}', { params: { path: { id, userId } } });
  if (error || !data) throw toApiError(error, 'Не удалось добавить участника');
  return data;
}

export async function removeGroupMember(id: RemoveMemberOperation['parameters']['path']['id'], userId: RemoveMemberOperation['parameters']['path']['userId']): Promise<void> {
  const { data, error } = await apiClient.DELETE('/groups/{id}/members/{userId}', { params: { path: { id, userId } } });
  if (error || !data) throw toApiError(error, 'Не удалось удалить участника');
}
