import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

type ReactionListOperation = paths['/statuses/{id}/reactions']['get'];
type SetReactionOperation = paths['/statuses/{id}/reaction']['put'];
type DeleteReactionOperation = paths['/statuses/{id}/reaction']['delete'];

export type ReactionList = ReactionListOperation['responses'][200]['content']['application/json'];
export type Reaction = ReactionList['items'][number];
export type ReactionSummary = SetReactionOperation['responses'][200]['content']['application/json'];
export type ReactionType = SetReactionOperation['requestBody']['content']['application/json']['type'];

export async function getStatusReactions(statusId: string): Promise<ReactionList> {
  const { data, error } = await apiClient.GET('/statuses/{id}/reactions', { params: { path: { id: statusId } } });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить реакции');
  return data;
}

export async function setStatusReaction(input: { statusId: string; type: ReactionType }): Promise<ReactionSummary> {
  const { data, error } = await apiClient.PUT('/statuses/{id}/reaction', {
    params: { path: { id: input.statusId } },
    body: { type: input.type },
  });
  if (error || !data) throw toApiError(error, 'Не удалось сохранить реакцию');
  return data;
}

export async function deleteStatusReaction(statusId: string): Promise<ReactionSummary> {
  const { data, error } = await apiClient.DELETE('/statuses/{id}/reaction', { params: { path: { id: statusId } } });
  if (error || !data) throw toApiError(error, 'Не удалось убрать реакцию');
  return data;
}
