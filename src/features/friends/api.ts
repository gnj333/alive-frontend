import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

type SearchOperation = paths['/users/search']['get'];
type SendRequestOperation = paths['/friend-requests']['post'];
type IncomingOperation = paths['/friend-requests/incoming']['get'];
type OutgoingOperation = paths['/friend-requests/outgoing']['get'];
type CancelRequestOperation = paths['/friend-requests/{id}']['delete'];
type AcceptRequestOperation = paths['/friend-requests/{id}/accept']['post'];
type RejectRequestOperation = paths['/friend-requests/{id}/reject']['post'];
type FriendsOperation = paths['/friends']['get'];
type RemoveFriendOperation = paths['/friends/{userId}']['delete'];
type BlockedUsersOperation = paths['/blocked-users']['get'];
type BlockUserOperation = paths['/blocked-users/{userId}']['put'];
type UnblockUserOperation = paths['/blocked-users/{userId}']['delete'];

export type SearchUsersParams = SearchOperation['parameters']['query'];
export type SearchUsersResult = SearchOperation['responses'][200]['content']['application/json'];
export type SocialUser = SearchUsersResult['items'][number];
export type SendFriendRequestInput = SendRequestOperation['requestBody']['content']['application/json'];
export type FriendRequest = IncomingOperation['responses'][200]['content']['application/json']['items'][number];
export type BlockedUser = BlockedUsersOperation['responses'][200]['content']['application/json']['items'][number];

export async function searchUsers(params: SearchUsersParams): Promise<SearchUsersResult> {
  const { data, error } = await apiClient.GET('/users/search', { params: { query: params } });
  if (error || !data) throw toApiError(error, 'Не удалось найти пользователей');
  return data;
}

export async function sendFriendRequest(input: SendFriendRequestInput): Promise<SendRequestOperation['responses'][201]['content']['application/json']> {
  const { data, error } = await apiClient.POST('/friend-requests', { body: input });
  if (error || !data) throw toApiError(error, 'Не удалось отправить заявку');
  return data;
}

export async function getIncomingRequests(): Promise<IncomingOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.GET('/friend-requests/incoming');
  if (error || !data) throw toApiError(error, 'Не удалось загрузить входящие заявки');
  return data;
}

export async function getOutgoingRequests(): Promise<OutgoingOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.GET('/friend-requests/outgoing');
  if (error || !data) throw toApiError(error, 'Не удалось загрузить исходящие заявки');
  return data;
}

export async function cancelFriendRequest(id: CancelRequestOperation['parameters']['path']['id']): Promise<CancelRequestOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.DELETE('/friend-requests/{id}', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось отменить заявку');
  return data;
}

export async function acceptFriendRequest(id: AcceptRequestOperation['parameters']['path']['id']): Promise<AcceptRequestOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.POST('/friend-requests/{id}/accept', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось принять заявку');
  return data;
}

export async function rejectFriendRequest(id: RejectRequestOperation['parameters']['path']['id']): Promise<RejectRequestOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.POST('/friend-requests/{id}/reject', { params: { path: { id } } });
  if (error || !data) throw toApiError(error, 'Не удалось отклонить заявку');
  return data;
}

export async function getFriends(): Promise<FriendsOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.GET('/friends');
  if (error || !data) throw toApiError(error, 'Не удалось загрузить друзей');
  return data;
}

export async function removeFriend(userId: RemoveFriendOperation['parameters']['path']['userId']): Promise<RemoveFriendOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.DELETE('/friends/{userId}', { params: { path: { userId } } });
  if (error || !data) throw toApiError(error, 'Не удалось удалить друга');
  return data;
}

export async function getBlockedUsers(): Promise<BlockedUsersOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.GET('/blocked-users');
  if (error || !data) throw toApiError(error, 'Не удалось загрузить список блокировок');
  return data;
}

export async function blockUser(userId: BlockUserOperation['parameters']['path']['userId']): Promise<BlockUserOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.PUT('/blocked-users/{userId}', { params: { path: { userId } } });
  if (error || !data) throw toApiError(error, 'Не удалось заблокировать пользователя');
  return data;
}

export async function unblockUser(userId: UnblockUserOperation['parameters']['path']['userId']): Promise<UnblockUserOperation['responses'][200]['content']['application/json']> {
  const { data, error } = await apiClient.DELETE('/blocked-users/{userId}', { params: { path: { userId } } });
  if (error || !data) throw toApiError(error, 'Не удалось разблокировать пользователя');
  return data;
}
