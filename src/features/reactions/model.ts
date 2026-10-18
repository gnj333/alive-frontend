import { combine, createEffect, createEvent, createStore, sample } from 'effector';

import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { ApiError } from '@/shared/api/ApiError';
import {
  deleteStatusReaction,
  getStatusReactions,
  setStatusReaction,
  type Reaction,
  type ReactionSummary,
  type ReactionType,
} from './api';

type ReactionAction = { statusId: string; type: ReactionType };
type AccountRequest<T> = T & { userId: string };
type ListRequest = AccountRequest<{ statusId: string }> & { requestId: number };
type ListState = {
  statusId: string | null;
  requestId: number | null;
  items: Reaction[];
  reactionCount: number;
  viewerReaction: ReactionType | null;
  error: string | null;
  loading: boolean;
};
type ActionError = { statusId: string; message: string };
type ListLoaded = { request: ListRequest; result: Awaited<ReturnType<typeof getStatusReactions>> };
type ListFailed = { request: ListRequest; error: Error };

let nextRequestId = 1;

export const reactionsOpened = createEvent<string>();
export const reactionSetRequested = createEvent<ReactionAction>();
export const reactionDeleteRequested = createEvent<string>();
export const statusReactionChanged = createEvent<ReactionSummary>();
const reactionsLoaded = createEvent<ListLoaded>();
const reactionsFailed = createEvent<ListFailed>();
const reactionActionFailed = createEvent<ActionError>();

const getStatusReactionsFx = createEffect(async ({ statusId }: ListRequest) =>
  getStatusReactions(statusId));
const setStatusReactionFx = createEffect(async ({ statusId, type }: AccountRequest<ReactionAction>) =>
  setStatusReaction({ statusId, type }));
const deleteStatusReactionFx = createEffect(async ({ statusId }: AccountRequest<{ statusId: string }>) =>
  deleteStatusReaction(statusId));

const errorMessage = (error: Error) => error instanceof ApiError ? error.message : 'Произошла непредвиденная ошибка';
const pendingActionKey = (request: AccountRequest<{ statusId: string }>) => `${request.userId}:${request.statusId}`;

const initialListState: ListState = {
  statusId: null,
  requestId: null,
  items: [],
  reactionCount: 0,
  viewerReaction: null,
  error: null,
  loading: false,
};

const $listState = createStore<ListState>(initialListState)
  .on(reactionsOpened, (_, statusId) => ({ ...initialListState, statusId, loading: true }))
  .on(getStatusReactionsFx, (state, request) => state.statusId === request.statusId
    ? { ...state, requestId: request.requestId, loading: true }
    : state)
  .on(reactionsLoaded, (state, { request, result }) =>
    state.statusId === request.statusId && state.requestId === request.requestId
    ? {
        statusId: request.statusId,
        requestId: request.requestId,
        items: result.items,
        reactionCount: result.reactionCount,
        viewerReaction: result.viewerReaction,
        error: null,
        loading: false,
      }
    : state)
  .on(reactionsFailed, (state, { request, error }) =>
    state.statusId === request.statusId && state.requestId === request.requestId
    ? { ...state, error: errorMessage(error), loading: false }
    : state)
  .on(statusReactionChanged, (state, summary) => state.statusId === summary.statusId
    ? { ...state, reactionCount: summary.reactionCount, viewerReaction: summary.viewerReaction }
    : state)
  .reset([logoutRequested, sessionExpired]);

export const $statusReactions = $listState.map((state) => state.items);
export const $reactionCount = $listState.map((state) => state.reactionCount);
export const $viewerReaction = $listState.map((state) => state.viewerReaction);
export const $reactionsError = $listState.map((state) => state.error);
export const $isReactionsLoading = $listState.map((state) => state.loading);
export const $reactionActionError = createStore<ActionError | null>(null)
  .on(reactionActionFailed, (_, failure) => failure)
  .reset([reactionSetRequested, reactionDeleteRequested, logoutRequested, sessionExpired]);
const $pendingReactionActions = createStore<string[]>([])
  .on([setStatusReactionFx, deleteStatusReactionFx], (keys, request) => [...keys, pendingActionKey(request)])
  .on([setStatusReactionFx.finally, deleteStatusReactionFx.finally], (keys, { params }) =>
    keys.filter((key) => key !== pendingActionKey(params)))
  .reset([logoutRequested, sessionExpired]);
export const $pendingReactionStatusIds = combine(
  $pendingReactionActions,
  $currentUser,
  (keys, user) => user
    ? keys.filter((key) => key.startsWith(`${user.id}:`)).map((key) => key.slice(user.id.length + 1))
    : [],
);

sample({
  clock: reactionsOpened,
  source: $currentUser,
  filter: (user) => user !== null,
  fn: (user, statusId): ListRequest => ({ statusId, userId: user?.id ?? '', requestId: nextRequestId++ }),
  target: getStatusReactionsFx,
});
sample({
  clock: reactionSetRequested,
  source: { user: $currentUser, pendingIds: $pendingReactionStatusIds },
  filter: ({ user, pendingIds }, action) => user !== null && !pendingIds.includes(action.statusId),
  fn: ({ user }, action): AccountRequest<ReactionAction> => ({ ...action, userId: user?.id ?? '' }),
  target: setStatusReactionFx,
});
sample({
  clock: reactionDeleteRequested,
  source: { user: $currentUser, pendingIds: $pendingReactionStatusIds },
  filter: ({ user, pendingIds }, statusId) => user !== null && !pendingIds.includes(statusId),
  fn: ({ user }, statusId): AccountRequest<{ statusId: string }> => ({ statusId, userId: user?.id ?? '' }),
  target: deleteStatusReactionFx,
});
sample({
  clock: [setStatusReactionFx.done, deleteStatusReactionFx.done],
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { result }) => result,
  target: statusReactionChanged,
});
sample({
  clock: getStatusReactionsFx.done,
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, result }): ListLoaded => ({ request: params, result }),
  target: reactionsLoaded,
});
sample({
  clock: getStatusReactionsFx.fail,
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, error }): ListFailed => ({ request: params, error }),
  target: reactionsFailed,
});
sample({
  clock: [setStatusReactionFx.fail, deleteStatusReactionFx.fail],
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, error }): ActionError => ({ statusId: params.statusId, message: errorMessage(error) }),
  target: reactionActionFailed,
});
sample({
  clock: statusReactionChanged,
  source: { user: $currentUser, list: $listState },
  filter: ({ user, list }, summary) => user !== null && list.statusId === summary.statusId,
  fn: ({ user }, summary): ListRequest => ({
    statusId: summary.statusId,
    userId: user?.id ?? '',
    requestId: nextRequestId++,
  }),
  target: getStatusReactionsFx,
});
