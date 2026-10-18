import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

type CommentListOperation = paths['/statuses/{id}/comments']['get'];
type CreateCommentOperation = paths['/statuses/{id}/comments']['post'];
type DeleteCommentOperation = paths['/statuses/{statusId}/comments/{commentId}']['delete'];

export type CommentList = CommentListOperation['responses'][200]['content']['application/json'];
export type StatusComment = CommentList['items'][number];
export type CreateCommentInput = CreateCommentOperation['requestBody']['content']['application/json'];
export type CreatedComment = CreateCommentOperation['responses'][201]['content']['application/json'];
export type CommentSummary = DeleteCommentOperation['responses'][200]['content']['application/json'];

export async function getStatusComments(statusId: string): Promise<CommentList> {
  const { data, error } = await apiClient.GET('/statuses/{id}/comments', { params: { path: { id: statusId } } });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить комментарии');
  return data;
}

export async function createStatusComment(input: { statusId: string; text: string }): Promise<CreatedComment> {
  const { data, error } = await apiClient.POST('/statuses/{id}/comments', {
    params: { path: { id: input.statusId } },
    body: { text: input.text },
  });
  if (error || !data) throw toApiError(error, 'Не удалось отправить комментарий');
  return data;
}

export async function deleteStatusComment(input: { statusId: string; commentId: string }): Promise<CommentSummary> {
  const { data, error } = await apiClient.DELETE('/statuses/{statusId}/comments/{commentId}', {
    params: { path: { statusId: input.statusId, commentId: input.commentId } },
  });
  if (error || !data) throw toApiError(error, 'Не удалось удалить комментарий');
  return data;
}
