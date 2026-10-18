import { createEffect, createEvent, createStore, sample } from 'effector';

import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { ApiError } from '@/shared/api/ApiError';
import { getStatusViews, recordStatusView, type StatusView } from './api';

type Request = { statusId: string; userId: string; requestId: number };
type ListState = { statusId: string | null; requestId: number | null; items: StatusView[]; error: string | null; loading: boolean };
let nextRequestId = 1;

export const statusViewed = createEvent<string>();
export const viewsOpened = createEvent<string>();
const viewsLoaded = createEvent<{ request: Request; result: Awaited<ReturnType<typeof getStatusViews>> }>();
const viewsFailed = createEvent<{ request: Request; error: Error }>();
const recordFailed = createEvent<{ request: Request; error: Error }>();
const recordSucceeded = createEvent<Request>();
const recordViewFx = createEffect(async ({ statusId }: Request) => recordStatusView(statusId));
const getViewsFx = createEffect(async ({ statusId }: Request) => getStatusViews(statusId));
const initial: ListState = { statusId: null, requestId: null, items: [], error: null, loading: false };

const $list = createStore<ListState>(initial)
  .on(viewsOpened, (_, statusId) => ({ ...initial, statusId, loading: true }))
  .on(getViewsFx, (state, request) => state.statusId === request.statusId ? { ...state, requestId: request.requestId } : state)
  .on(viewsLoaded, (state, { request, result }) => state.statusId === request.statusId && state.requestId === request.requestId
    ? { ...state, items: result.items, error: null, loading: false } : state)
  .on(viewsFailed, (state, { request, error }) => state.statusId === request.statusId && state.requestId === request.requestId
    ? { ...state, error: error instanceof ApiError ? error.message : 'Не удалось загрузить просмотры', loading: false } : state)
  .reset([logoutRequested, sessionExpired]);

export const $statusViews = $list.map((state) => state.items);
export const $viewsError = $list.map((state) => state.error);
export const $viewsLoading = $list.map((state) => state.loading);
export const $viewRecordError = createStore<{ statusId: string; message: string } | null>(null)
  .on(recordFailed, (_, { request }) => ({ statusId: request.statusId, message: 'Не удалось сохранить просмотр' }))
  .reset([recordSucceeded, logoutRequested, sessionExpired]);

sample({ clock: statusViewed, source: $currentUser, filter: (user) => user !== null,
  fn: (user, statusId): Request => ({ statusId, userId: user?.id ?? '', requestId: nextRequestId++ }), target: recordViewFx });
sample({ clock: viewsOpened, source: $currentUser, filter: (user) => user !== null,
  fn: (user, statusId): Request => ({ statusId, userId: user?.id ?? '', requestId: nextRequestId++ }), target: getViewsFx });
sample({ clock: recordViewFx.done, source: $currentUser, filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params }) => params, target: recordSucceeded });
sample({ clock: recordViewFx.fail, source: $currentUser, filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, error }) => ({ request: params, error }), target: recordFailed });
sample({ clock: getViewsFx.done, source: $currentUser, filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, result }) => ({ request: params, result }), target: viewsLoaded });
sample({ clock: getViewsFx.fail, source: $currentUser, filter: (user, { params }) => user?.id === params.userId,
  fn: (_, { params, error }) => ({ request: params, error }), target: viewsFailed });
