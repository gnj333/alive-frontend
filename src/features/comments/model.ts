import { combine, createEffect, createEvent, createStore, sample } from 'effector';

import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { ApiError } from '@/shared/api/ApiError';
import {
  createStatusComment,
  deleteStatusComment,
  getStatusComments,
  type CommentSummary,
  type StatusComment,
} from './api';

type AccountRequest<T> = T & { userId: string };
type ListRequest = AccountRequest<{ statusId: string }> & { requestId: number };
type CreateRequest = AccountRequest<{ statusId: string; text: string }>;
type DeleteRequest = AccountRequest<{ statusId: string; commentId: string }>;
type ListState = {
  statusId: string | null;
  requestId: number | null;
  items: StatusComment[];
  commentCount: number;
  error: string | null;
  loading: boolean;
};
type ActionError = { id: string; message: string };
type ListLoaded = { request: ListRequest; result: Awaited<ReturnType<typeof getStatusComments>> };
type ListFailed = { request: ListRequest; error: Error };
type CommentCreated = { request: CreateRequest; result: Awaited<ReturnType<typeof createStatusComment>> };
type CommentDeleted = { request: DeleteRequest; result: CommentSummary };

let nextRequestId = 1;

export const commentsOpened = createEvent<string>();
export const commentCreateRequested = createEvent<{ statusId: string; text: string }>();
export const commentDeleteRequested = createEvent<{ statusId: string; commentId: string }>();
export const statusCommentCountChanged = createEvent<CommentSummary>();
export const remoteCommentsChanged = createEvent<string>();
const commentsLoaded = createEvent<ListLoaded>();
const commentsFailed = createEvent<ListFailed>();
const commentCreated = createEvent<CommentCreated>();
const commentDeleted = createEvent<CommentDeleted>();
const commentCreateFailed = createEvent<ActionError>();
const commentDeleteFailed = createEvent<ActionError>();

const getStatusCommentsFx = createEffect(async ({ statusId }: ListRequest) => getStatusComments(statusId));
const createStatusCommentFx = createEffect(async ({ statusId, text }: CreateRequest) =>
  createStatusComment({ statusId, text }));
const deleteStatusCommentFx = createEffect(async ({ statusId, commentId }: DeleteRequest) =>
  deleteStatusComment({ statusId, commentId }));

const errorMessage = (error: Error) => error instanceof ApiError ? error.message : 'Произошла непредвиденная ошибка';
const deleteKey = (request: DeleteRequest) => `${request.userId}:${request.commentId}`;
const initialListState: ListState = {
  statusId: null,
  requestId: null,
  items: [],
  commentCount: 0,
  error: null,
  loading: false,
};

const $listState = createStore(initialListState)
  .on(commentsOpened, (_, statusId): ListState => ({ ...initialListState, statusId, loading: true }))
  .on(getStatusCommentsFx, (state, request) => state.statusId === request.statusId
    ? { ...state, requestId: request.requestId, loading: true }
    : state)
  .on(commentsLoaded, (state, { request, result }) =>
    state.statusId === request.statusId && state.requestId === request.requestId
      ? { ...state, items: result.items, commentCount: result.commentCount, error: null, loading: false }
      : state)
  .on(commentsFailed, (state, { request, error }) =>
    state.statusId === request.statusId && state.requestId === request.requestId
      ? { ...state, error: errorMessage(error), loading: false }
      : state)
  .on(commentCreated, (state, { result }) => state.statusId === result.statusId
    ? {
        ...state,
        items: state.items.some((item) => item.id === result.comment.id)
          ? state.items
          : [...state.items, result.comment],
        commentCount: result.commentCount,
      }
    : state)
  .on(commentDeleted, (state, { request, result }) => state.statusId === result.statusId
    ? {
        ...state,
        items: state.items.filter((item) => item.id !== request.commentId),
        commentCount: result.commentCount,
      }
    : state)
  .reset([logoutRequested, sessionExpired]);

export const $statusComments = $listState.map((state) => state.items);
export const $commentCount = $listState.map((state) => state.commentCount);
export const $commentsError = $listState.map((state) => state.error);
export const $isCommentsLoading = $listState.map((state) => state.loading);
export const $isCommentCreating = createStatusCommentFx.pending;
export const $commentCreateError = createStore<ActionError | null>(null)
  .on(commentCreateFailed, (_, failure) => failure)
  .reset([commentCreateRequested, commentCreated, logoutRequested, sessionExpired]);
export const $lastCreatedComment = createStore<{ statusId: string; commentId: string } | null>(null)
  .on(commentCreated, (_, { result }) => ({ statusId: result.statusId, commentId: result.comment.id }))
  .reset([logoutRequested, sessionExpired]);
export const $commentDeleteError = createStore<ActionError | null>(null)
  .on(commentDeleteFailed, (_, failure) => failure)
  .reset([commentDeleteRequested, commentDeleted, logoutRequested, sessionExpired]);
const $pendingDeletes = createStore<string[]>([])
  .on(deleteStatusCommentFx, (keys, request) => [...keys, deleteKey(request)])
  .on(deleteStatusCommentFx.finally, (keys, { params }) => keys.filter((key) => key !== deleteKey(params)))
  .reset([logoutRequested, sessionExpired]);
export const $pendingCommentIds = combine($pendingDeletes, $currentUser, (keys, user) => user
  ? keys.filter((key) => key.startsWith(`${user.id}:`)).map((key) => key.slice(user.id.length + 1))
  : []);

sample({
  clock: commentsOpened,
  source: $currentUser,
  filter: (user) => user !== null,
  fn: (user, statusId): ListRequest => ({ statusId, userId: user?.id ?? '', requestId: nextRequestId++ }),
  target: getStatusCommentsFx,
});
sample({
  clock: commentCreateRequested,
  source: { user: $currentUser, pending: createStatusCommentFx.pending },
  filter: ({ user, pending }) => user !== null && !pending,
  fn: ({ user }, input): CreateRequest => ({ ...input, text: input.text.trim(), userId: user?.id ?? '' }),
  target: createStatusCommentFx,
});
sample({
  clock: commentDeleteRequested,
  source: { user: $currentUser, pendingIds: $pendingCommentIds },
  filter: ({ user, pendingIds }, input) => user !== null && !pendingIds.includes(input.commentId),
  fn: ({ user }, input): DeleteRequest => ({ ...input, userId: user?.id ?? '' }),
  target: deleteStatusCommentFx,
});
sample({
  clock: getStatusCommentsFx.done,
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, result }): ListLoaded => ({ request: params, result }),
  target: commentsLoaded,
});
sample({
  clock: getStatusCommentsFx.fail,
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, error }): ListFailed => ({ request: params, error }),
  target: commentsFailed,
});
sample({
  clock: createStatusCommentFx.done,
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, result }): CommentCreated => ({ request: params, result }),
  target: commentCreated,
});
sample({
  clock: deleteStatusCommentFx.done,
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, result }): CommentDeleted => ({ request: params, result }),
  target: commentDeleted,
});
sample({ clock: commentCreated, fn: ({ result }) => result, target: statusCommentCountChanged });
sample({ clock: commentDeleted, fn: ({ result }) => result, target: statusCommentCountChanged });
sample({
  clock: remoteCommentsChanged,
  source: { user: $currentUser, list: $listState },
  filter: ({ user, list }, statusId) => user !== null && list.statusId === statusId,
  fn: ({ user }, statusId): ListRequest => ({ statusId, userId: user?.id ?? '', requestId: nextRequestId++ }),
  target: getStatusCommentsFx,
});
sample({
  clock: createStatusCommentFx.fail,
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, error }): ActionError => ({ id: params.statusId, message: errorMessage(error) }),
  target: commentCreateFailed,
});
sample({
  clock: deleteStatusCommentFx.fail,
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, error }): ActionError => ({ id: params.commentId, message: errorMessage(error) }),
  target: commentDeleteFailed,
});
