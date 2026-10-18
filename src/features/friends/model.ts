import { createEffect, createEvent, createStore, sample } from 'effector';

import { logoutRequested, sessionExpired } from '@/features/auth/model';
import { ApiError } from '@/shared/api/ApiError';
import {
  acceptFriendRequest,
  blockUser,
  cancelFriendRequest,
  getBlockedUsers,
  getFriends,
  getIncomingRequests,
  getOutgoingRequests,
  rejectFriendRequest,
  removeFriend,
  searchUsers,
  sendFriendRequest,
  unblockUser,
  type BlockedUser,
  type FriendRequest,
  type SocialUser,
} from './api';

type UserAction = { userId: string };
type RequestAction = UserAction & { requestId: string };
type RelationshipStatus = SocialUser['relationship']['status'];
type RelationshipChange = UserAction & { status: RelationshipStatus; requestId: string | null };

export const searchSubmitted = createEvent<string>();
export const searchRetryRequested = createEvent();
export const incomingOpened = createEvent();
export const outgoingOpened = createEvent();
export const friendsOpened = createEvent();
export const blockedUsersOpened = createEvent();
export const sendFriendRequestRequested = createEvent<UserAction>();
export const cancelFriendRequestRequested = createEvent<RequestAction>();
export const acceptFriendRequestRequested = createEvent<RequestAction>();
export const rejectFriendRequestRequested = createEvent<RequestAction>();
export const removeFriendRequested = createEvent<UserAction>();
export const blockUserRequested = createEvent<UserAction>();
export const unblockUserRequested = createEvent<UserAction>();
export const relationshipChanged = createEvent<RelationshipChange>();
export const socialActionErrorCleared = createEvent();
export const blockedNavigationHandled = createEvent();

const searchUsersFx = createEffect((q: string) => searchUsers({ q, limit: 20, offset: 0 }));
const getIncomingRequestsFx = createEffect(getIncomingRequests);
const getOutgoingRequestsFx = createEffect(getOutgoingRequests);
const getFriendsFx = createEffect(getFriends);
const getBlockedUsersFx = createEffect(getBlockedUsers);
const sendFriendRequestFx = createEffect(({ userId }: UserAction) => sendFriendRequest({ receiverId: userId }));
const cancelFriendRequestFx = createEffect(({ requestId }: RequestAction) => cancelFriendRequest(requestId));
const acceptFriendRequestFx = createEffect(({ requestId }: RequestAction) => acceptFriendRequest(requestId));
const rejectFriendRequestFx = createEffect(({ requestId }: RequestAction) => rejectFriendRequest(requestId));
const removeFriendFx = createEffect(({ userId }: UserAction) => removeFriend(userId));
const blockUserFx = createEffect(({ userId }: UserAction) => blockUser(userId));
const unblockUserFx = createEffect(({ userId }: UserAction) => unblockUser(userId));

const errorMessage = (error: Error) =>
  error instanceof ApiError ? error.message : 'Произошла непредвиденная ошибка';
const actionKey = (action: string, id: string) => `${action}:${id}`;

export const pendingActionKey = {
  send: (userId: string) => actionKey('send', userId),
  cancel: (requestId: string) => actionKey('cancel', requestId),
  accept: (requestId: string) => actionKey('accept', requestId),
  reject: (requestId: string) => actionKey('reject', requestId),
  remove: (userId: string) => actionKey('remove', userId),
  block: (userId: string) => actionKey('block', userId),
  unblock: (userId: string) => actionKey('unblock', userId),
};

export const $searchResults = createStore<SocialUser[]>([])
  .on(searchUsersFx.doneData, (_, result) => result.items)
  .on(relationshipChanged, (users, change) => users.map((user) => user.id === change.userId
    ? { ...user, relationship: { status: change.status, requestId: change.requestId } }
    : user))
  .on(blockUserFx.done, (users, { params }) => users.filter((user) => user.id !== params.userId))
  .reset([logoutRequested, sessionExpired]);
export const $submittedSearchQuery = createStore('')
  .on(searchUsersFx, (_, query) => query)
  .reset([logoutRequested, sessionExpired]);
export const $hasSearched = createStore(false)
  .on(searchUsersFx, () => true)
  .reset([logoutRequested, sessionExpired]);
export const $incomingRequests = createStore<FriendRequest[]>([])
  .on(getIncomingRequestsFx.doneData, (_, result) => result.items)
  .reset([logoutRequested, sessionExpired]);
export const $outgoingRequests = createStore<FriendRequest[]>([])
  .on(getOutgoingRequestsFx.doneData, (_, result) => result.items)
  .reset([logoutRequested, sessionExpired]);
export const $friends = createStore<SocialUser[]>([])
  .on(getFriendsFx.doneData, (_, result) => result.items)
  .reset([logoutRequested, sessionExpired]);
export const $blockedUsers = createStore<BlockedUser[]>([])
  .on(getBlockedUsersFx.doneData, (_, result) => result.items)
  .reset([logoutRequested, sessionExpired]);

export const $searchError = createStore<string | null>(null)
  .on(searchUsersFx.failData, (_, error) => errorMessage(error))
  .reset([searchUsersFx, searchUsersFx.done, logoutRequested, sessionExpired]);
export const $incomingError = createStore<string | null>(null)
  .on(getIncomingRequestsFx.failData, (_, error) => errorMessage(error))
  .reset([getIncomingRequestsFx, getIncomingRequestsFx.done, logoutRequested, sessionExpired]);
export const $outgoingError = createStore<string | null>(null)
  .on(getOutgoingRequestsFx.failData, (_, error) => errorMessage(error))
  .reset([getOutgoingRequestsFx, getOutgoingRequestsFx.done, logoutRequested, sessionExpired]);
export const $friendsError = createStore<string | null>(null)
  .on(getFriendsFx.failData, (_, error) => errorMessage(error))
  .reset([getFriendsFx, getFriendsFx.done, logoutRequested, sessionExpired]);
export const $blockedUsersError = createStore<string | null>(null)
  .on(getBlockedUsersFx.failData, (_, error) => errorMessage(error))
  .reset([getBlockedUsersFx, getBlockedUsersFx.done, logoutRequested, sessionExpired]);
export const $socialActionError = createStore<string | null>(null)
  .on([
    sendFriendRequestFx.failData,
    cancelFriendRequestFx.failData,
    acceptFriendRequestFx.failData,
    rejectFriendRequestFx.failData,
    removeFriendFx.failData,
    blockUserFx.failData,
    unblockUserFx.failData,
  ], (_, error) => errorMessage(error))
  .reset([
    sendFriendRequestRequested,
    cancelFriendRequestRequested,
    acceptFriendRequestRequested,
    rejectFriendRequestRequested,
    removeFriendRequested,
    blockUserRequested,
    unblockUserRequested,
    socialActionErrorCleared,
    searchSubmitted,
    incomingOpened,
    outgoingOpened,
    friendsOpened,
    logoutRequested,
    sessionExpired,
  ]);
export const $lastBlockedUserId = createStore<string | null>(null)
  .on(blockUserFx.done, (_, { params }) => params.userId)
  .reset([blockUserRequested, blockedNavigationHandled, logoutRequested, sessionExpired]);

export const $pendingActions = createStore<string[]>([])
  .on(sendFriendRequestFx, (keys, { userId }) => [...keys, pendingActionKey.send(userId)])
  .on(cancelFriendRequestFx, (keys, { requestId }) => [...keys, pendingActionKey.cancel(requestId)])
  .on(acceptFriendRequestFx, (keys, { requestId }) => [...keys, pendingActionKey.accept(requestId)])
  .on(rejectFriendRequestFx, (keys, { requestId }) => [...keys, pendingActionKey.reject(requestId)])
  .on(removeFriendFx, (keys, { userId }) => [...keys, pendingActionKey.remove(userId)])
  .on(blockUserFx, (keys, { userId }) => [...keys, pendingActionKey.block(userId)])
  .on(unblockUserFx, (keys, { userId }) => [...keys, pendingActionKey.unblock(userId)])
  .on(sendFriendRequestFx.finally, (keys, { params }) => keys.filter((key) => key !== pendingActionKey.send(params.userId)))
  .on(cancelFriendRequestFx.finally, (keys, { params }) => keys.filter((key) => key !== pendingActionKey.cancel(params.requestId)))
  .on(acceptFriendRequestFx.finally, (keys, { params }) => keys.filter((key) => key !== pendingActionKey.accept(params.requestId)))
  .on(rejectFriendRequestFx.finally, (keys, { params }) => keys.filter((key) => key !== pendingActionKey.reject(params.requestId)))
  .on(removeFriendFx.finally, (keys, { params }) => keys.filter((key) => key !== pendingActionKey.remove(params.userId)))
  .on(blockUserFx.finally, (keys, { params }) => keys.filter((key) => key !== pendingActionKey.block(params.userId)))
  .on(unblockUserFx.finally, (keys, { params }) => keys.filter((key) => key !== pendingActionKey.unblock(params.userId)))
  .reset([logoutRequested, sessionExpired]);

export const $isSearchLoading = searchUsersFx.pending;
export const $isIncomingLoading = getIncomingRequestsFx.pending;
export const $isOutgoingLoading = getOutgoingRequestsFx.pending;
export const $isFriendsLoading = getFriendsFx.pending;
export const $isBlockedUsersLoading = getBlockedUsersFx.pending;

sample({
  clock: searchSubmitted,
  source: searchUsersFx.pending,
  filter: (pending, query) => !pending && query.trim().length > 0,
  fn: (_, query) => query.trim(),
  target: searchUsersFx,
});
sample({
  clock: searchRetryRequested,
  source: { query: $submittedSearchQuery, pending: searchUsersFx.pending },
  filter: ({ query, pending }) => !pending && query.length > 0,
  fn: ({ query }) => query,
  target: searchUsersFx,
});
sample({ clock: incomingOpened, filter: getIncomingRequestsFx.pending.map((pending) => !pending), target: getIncomingRequestsFx });
sample({ clock: outgoingOpened, filter: getOutgoingRequestsFx.pending.map((pending) => !pending), target: getOutgoingRequestsFx });
sample({ clock: friendsOpened, filter: getFriendsFx.pending.map((pending) => !pending), target: getFriendsFx });
sample({ clock: blockedUsersOpened, filter: getBlockedUsersFx.pending.map((pending) => !pending), target: getBlockedUsersFx });

sample({ clock: sendFriendRequestRequested, source: $pendingActions, filter: (keys, action) => !keys.includes(pendingActionKey.send(action.userId)), fn: (_, action) => action, target: sendFriendRequestFx });
sample({ clock: cancelFriendRequestRequested, source: $pendingActions, filter: (keys, action) => !keys.includes(pendingActionKey.cancel(action.requestId)), fn: (_, action) => action, target: cancelFriendRequestFx });
sample({ clock: acceptFriendRequestRequested, source: $pendingActions, filter: (keys, action) => !keys.includes(pendingActionKey.accept(action.requestId)), fn: (_, action) => action, target: acceptFriendRequestFx });
sample({ clock: rejectFriendRequestRequested, source: $pendingActions, filter: (keys, action) => !keys.includes(pendingActionKey.reject(action.requestId)), fn: (_, action) => action, target: rejectFriendRequestFx });
sample({ clock: removeFriendRequested, source: $pendingActions, filter: (keys, action) => !keys.includes(pendingActionKey.remove(action.userId)), fn: (_, action) => action, target: removeFriendFx });
sample({ clock: blockUserRequested, source: $pendingActions, filter: (keys, action) => !keys.includes(pendingActionKey.block(action.userId)), fn: (_, action) => action, target: blockUserFx });
sample({ clock: unblockUserRequested, source: $pendingActions, filter: (keys, action) => !keys.includes(pendingActionKey.unblock(action.userId)), fn: (_, action) => action, target: unblockUserFx });

sample({ clock: sendFriendRequestFx.done, fn: ({ params, result }) => ({ userId: params.userId, status: 'outgoing_request' as const, requestId: result.id }), target: relationshipChanged });
sample({ clock: cancelFriendRequestFx.done, fn: ({ params }) => ({ userId: params.userId, status: 'none' as const, requestId: null }), target: relationshipChanged });
sample({ clock: acceptFriendRequestFx.done, fn: ({ params }) => ({ userId: params.userId, status: 'friend' as const, requestId: null }), target: relationshipChanged });
sample({ clock: rejectFriendRequestFx.done, fn: ({ params }) => ({ userId: params.userId, status: 'none' as const, requestId: null }), target: relationshipChanged });
sample({ clock: removeFriendFx.done, fn: ({ params }) => ({ userId: params.userId, status: 'none' as const, requestId: null }), target: relationshipChanged });

sample({ clock: sendFriendRequestFx.done, target: getOutgoingRequestsFx });
sample({ clock: cancelFriendRequestFx.done, target: getOutgoingRequestsFx });
sample({ clock: [acceptFriendRequestFx.done, rejectFriendRequestFx.done], target: getIncomingRequestsFx });
sample({ clock: [acceptFriendRequestFx.done, removeFriendFx.done, blockUserFx.done], target: getFriendsFx });
sample({ clock: blockUserFx.done, target: [getIncomingRequestsFx, getOutgoingRequestsFx, getBlockedUsersFx] });
sample({ clock: unblockUserFx.done, target: getBlockedUsersFx });
