import { combine, createEffect, createEvent, createStore, sample } from 'effector';

import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { statusCommentCountChanged } from '@/features/comments/model';
import { statusReactionChanged } from '@/features/reactions/model';
import { ApiError } from '@/shared/api/ApiError';
import { getFeed, type FeedItem, type FeedResult } from './api';

const PAGE_SIZE = 20;
type RequestMode = 'initial' | 'refresh' | 'more';
type FeedRequest = { mode: RequestMode; offset: number; userId: string; reactionVersion: number; commentVersion: number };
type ReactionChange = { version: number; reactionCount: number; viewerReaction: FeedItem['viewerReaction'] };
type CommentChange = { version: number; commentCount: number };
type FeedLoaded = {
  request: FeedRequest;
  result: FeedResult;
  reactionChanges: Record<string, ReactionChange>;
  commentChanges: Record<string, CommentChange>;
  deletedStatusIds: string[];
};
type FeedFailed = { request: FeedRequest; error: Error };

let nextReactionVersion = 1;
let nextCommentVersion = 1;

export const feedOpened = createEvent();
export const feedRefreshRequested = createEvent();
export const feedRemoteChanged = createEvent();
export const feedLoadMoreRequested = createEvent();
export const feedStatusDeleted = createEvent<string>();

const getFeedFx = createEffect(async (request: FeedRequest): Promise<FeedResult> => getFeed({
  limit: PAGE_SIZE,
  offset: request.offset,
}));
const feedLoaded = createEvent<FeedLoaded>();
const feedFailed = createEvent<FeedFailed>();
const versionedReactionChanged = statusReactionChanged.map((summary) => ({
  summary,
  version: nextReactionVersion++,
}));
const versionedCommentChanged = statusCommentCountChanged.map((summary) => ({
  summary,
  version: nextCommentVersion++,
}));

function appendUnique(current: FeedItem[], incoming: FeedItem[]): FeedItem[] {
  const ids = new Set(current.map((item) => item.id));
  return [...current, ...incoming.filter((item) => !ids.has(item.id))];
}

function preserveChangedReactions(
  request: FeedRequest,
  incoming: FeedItem[],
  changes: Record<string, ReactionChange>,
): FeedItem[] {
  return incoming.map((item) => {
    const change = changes[item.id];
    return change && change.version > request.reactionVersion
      ? { ...item, reactionCount: change.reactionCount, viewerReaction: change.viewerReaction }
      : item;
  });
}

function preserveChangedComments(
  request: FeedRequest,
  incoming: FeedItem[],
  changes: Record<string, CommentChange>,
): FeedItem[] {
  return incoming.map((item) => {
    const change = changes[item.id];
    return change && change.version > request.commentVersion
      ? { ...item, commentCount: change.commentCount }
      : item;
  });
}

const errorMessage = (error: Error) => error instanceof ApiError ? error.message : 'Произошла непредвиденная ошибка';

export const $feed = createStore<FeedItem[]>([])
  .on(feedLoaded, (items, { request, result, reactionChanges, commentChanges, deletedStatusIds }) => {
    const incoming = preserveChangedComments(
      request,
      preserveChangedReactions(request, result.items, reactionChanges),
      commentChanges,
    );
    const visible = incoming.filter((item) => !deletedStatusIds.includes(item.id));
    return request.mode === 'more' ? appendUnique(items, visible) : visible;
  })
  .on(statusReactionChanged, (items, summary) => items.map((item) => item.id === summary.statusId
    ? { ...item, reactionCount: summary.reactionCount, viewerReaction: summary.viewerReaction }
    : item))
  .on(statusCommentCountChanged, (items, summary) => items.map((item) => item.id === summary.statusId
    ? { ...item, commentCount: summary.commentCount }
    : item))
  .on(feedStatusDeleted, (items, id) => items.filter((item) => item.id !== id))
  .reset([logoutRequested, sessionExpired]);
const $deletedStatusIds = createStore<string[]>([])
  .on(feedStatusDeleted, (ids, id) => [...ids, id])
  .reset([logoutRequested, sessionExpired]);
const $reactionVersion = createStore(0)
  .on(versionedReactionChanged, (_, change) => change.version)
  .reset([logoutRequested, sessionExpired]);
const $reactionChanges = createStore<Record<string, ReactionChange>>({})
  .on(versionedReactionChanged, (changes, { summary, version }) => ({
    ...changes,
    [summary.statusId]: {
      version,
      reactionCount: summary.reactionCount,
      viewerReaction: summary.viewerReaction,
    },
  }))
  .reset([logoutRequested, sessionExpired]);
const $commentVersion = createStore(0)
  .on(versionedCommentChanged, (_, change) => change.version)
  .reset([logoutRequested, sessionExpired]);
const $commentChanges = createStore<Record<string, CommentChange>>({})
  .on(versionedCommentChanged, (changes, { summary, version }) => ({
    ...changes,
    [summary.statusId]: { version, commentCount: summary.commentCount },
  }))
  .reset([logoutRequested, sessionExpired]);
export const $feedNextOffset = createStore<number | null>(null)
  .on(feedLoaded, (_, { result }) => result.nextOffset)
  .reset([logoutRequested, sessionExpired]);
export const $feedError = createStore<string | null>(null)
  .on(feedFailed, (_, { error }) => errorMessage(error))
  .reset([feedOpened, feedRefreshRequested, feedLoadMoreRequested, feedLoaded, logoutRequested, sessionExpired]);
export const $feedErrorMode = createStore<RequestMode>('initial')
  .on(feedFailed, (_, { request }) => request.mode)
  .reset([logoutRequested, sessionExpired]);
const $requestMode = createStore<RequestMode>('initial')
  .on(getFeedFx, (_, request) => request.mode)
  .reset([logoutRequested, sessionExpired]);
const $requestUserId = createStore<string | null>(null)
  .on(getFeedFx, (_, request) => request.userId)
  .reset([logoutRequested, sessionExpired]);
// A socket notification arriving during a request must trigger another read after that request completes.
const $remoteRefreshQueued = createStore(false)
  .on(feedRemoteChanged, () => true)
  .on(getFeedFx, () => false)
  .reset([logoutRequested, sessionExpired]);
export const $isFeedLoading = combine(
  getFeedFx.pending,
  $requestMode,
  $feed,
  (pending, mode, items) => pending && mode === 'initial' && items.length === 0,
);
export const $isFeedRefreshing = combine(
  getFeedFx.pending,
  $requestMode,
  (pending, mode) => pending && mode === 'refresh',
);
export const $isFeedLoadingMore = combine(
  getFeedFx.pending,
  $requestMode,
  (pending, mode) => pending && mode === 'more',
);

sample({
  clock: feedOpened,
  source: combine({
    user: $currentUser,
    pending: getFeedFx.pending,
    requestUserId: $requestUserId,
    reactionVersion: $reactionVersion,
    commentVersion: $commentVersion,
  }),
  filter: ({ user, pending, requestUserId }) => user !== null && (!pending || requestUserId !== user.id),
  fn: ({ user, reactionVersion, commentVersion }): FeedRequest => ({
    mode: 'initial', offset: 0, userId: user?.id ?? '', reactionVersion, commentVersion,
  }),
  target: getFeedFx,
});
sample({
  clock: feedRefreshRequested,
  source: combine({
    user: $currentUser,
    pending: getFeedFx.pending,
    requestUserId: $requestUserId,
    reactionVersion: $reactionVersion,
    commentVersion: $commentVersion,
  }),
  filter: ({ user, pending, requestUserId }) => user !== null && (!pending || requestUserId !== user.id),
  fn: ({ user, reactionVersion, commentVersion }): FeedRequest => ({
    mode: 'refresh', offset: 0, userId: user?.id ?? '', reactionVersion, commentVersion,
  }),
  target: getFeedFx,
});
sample({
  clock: feedRemoteChanged,
  source: getFeedFx.pending,
  filter: (pending) => !pending,
  target: feedRefreshRequested,
});
sample({
  clock: getFeedFx.finally,
  source: { queued: $remoteRefreshQueued, user: $currentUser },
  filter: ({ queued, user }, { params }) => queued && user?.id === params.userId,
  target: feedRefreshRequested,
});
sample({
  clock: feedLoadMoreRequested,
  source: combine({
    user: $currentUser,
    nextOffset: $feedNextOffset,
    pending: getFeedFx.pending,
    reactionVersion: $reactionVersion,
    commentVersion: $commentVersion,
  }),
  filter: ({ user, nextOffset, pending }) => user !== null && nextOffset !== null && !pending,
  fn: ({ user, nextOffset, reactionVersion, commentVersion }): FeedRequest => ({
    mode: 'more',
    offset: nextOffset ?? 0,
    userId: user?.id ?? '',
    reactionVersion,
    commentVersion,
  }),
  target: getFeedFx,
});
sample({
  clock: getFeedFx.done,
  source: combine({ user: $currentUser, reactionChanges: $reactionChanges, commentChanges: $commentChanges, deletedStatusIds: $deletedStatusIds }),
  filter: ({ user }, { params }) => user?.id === params.userId,
  fn: ({ reactionChanges, commentChanges, deletedStatusIds }, { params, result }): FeedLoaded => ({
    request: params,
    result,
    reactionChanges,
    commentChanges,
    deletedStatusIds,
  }),
  target: feedLoaded,
});
sample({
  clock: getFeedFx.fail,
  source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, error }): FeedFailed => ({ request: params, error }),
  target: feedFailed,
});
