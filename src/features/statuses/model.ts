import { createEffect, createEvent, createStore, sample } from 'effector';

import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { ApiError } from '@/shared/api/ApiError';
import {
  createStatus,
  deleteStatus,
  getStatus,
  getUserStatuses,
  updateStatus,
  type CreateStatusInput,
  type Status,
  type UpdateStatusInput,
} from './api';

type DetailState = { id: string | null; status: Status | null; error: string | null; loading: boolean };

export const statusCreateOpened = createEvent();
export const myStatusesOpened = createEvent();
export const statusOpened = createEvent<string>();
export const statusEditOpened = createEvent<string>();
export const statusChangedRemotely = createEvent<string>();
export const statusDeletedRemotely = createEvent<string>();
export const statusCreateRequested = createEvent<CreateStatusInput>();
export const statusUpdateRequested = createEvent<UpdateStatusInput>();
export const statusDeleteRequested = createEvent<string>();

const createStatusFx = createEffect(createStatus);
const getStatusFx = createEffect(getStatus);
const getMyStatusesFx = createEffect(getUserStatuses);
const updateStatusFx = createEffect(updateStatus);
const deleteStatusFx = createEffect(deleteStatus);
const errorMessage = (error: Error) => error instanceof ApiError ? error.message : 'Произошла непредвиденная ошибка';

export const $myStatuses = createStore<Status[]>([])
  .on(getMyStatusesFx.doneData, (_, result) => result.items)
  .on(createStatusFx.doneData, (items, status) => [status, ...items.filter((item) => item.id !== status.id)])
  .on(updateStatusFx.doneData, (items, status) => items.map((item) => item.id === status.id ? status : item))
  .on(statusDeletedRemotely, (items, id) => items.filter((item) => item.id !== id))
  .on(deleteStatusFx.done, (items, { params }) => items.filter((item) => item.id !== params))
  .reset([logoutRequested, sessionExpired]);
export const $myStatusesError = createStore<string | null>(null)
  .on(getMyStatusesFx.failData, (_, error) => errorMessage(error))
  .reset([myStatusesOpened, getMyStatusesFx.done, logoutRequested, sessionExpired]);
export const $isMyStatusesLoading = getMyStatusesFx.pending;

const $detailState = createStore<DetailState>({ id: null, status: null, error: null, loading: false })
  .on([statusOpened, statusEditOpened], (_, id) => ({ id, status: null, error: null, loading: true }))
  .on(getStatusFx.done, (state, { params, result }) => state.id === params ? { ...state, status: result, loading: false } : state)
  .on(getStatusFx.fail, (state, { params, error }) => state.id === params ? { ...state, status: null, error: errorMessage(error), loading: false } : state)
  .on(updateStatusFx.doneData, (state, status) => state.id === status.id ? { ...state, status } : state)
  .on(statusDeletedRemotely, (state, id) => state.id === id
    ? { ...state, status: null, error: 'Статус удалён', loading: false }
    : state)
  .reset([logoutRequested, sessionExpired]);
export const $selectedStatus = $detailState.map((state) => state.status);
export const $statusDetailsError = $detailState.map((state) => state.error);
export const $isStatusLoading = $detailState.map((state) => state.loading);

export const $statusSubmitError = createStore<string | null>(null)
  .on([createStatusFx.failData, updateStatusFx.failData], (_, error) => errorMessage(error))
  .reset([statusCreateOpened, statusEditOpened, statusCreateRequested, statusUpdateRequested, logoutRequested, sessionExpired]);
export const $statusDeleteError = createStore<string | null>(null)
  .on(deleteStatusFx.failData, (_, error) => errorMessage(error))
  .reset([statusOpened, statusDeleteRequested, logoutRequested, sessionExpired]);
export const $createdStatusId = createStore<string | null>(null)
  .on(createStatusFx.doneData, (_, status) => status.id)
  .reset([statusCreateOpened, statusCreateRequested, logoutRequested, sessionExpired]);
export const $updatedStatusId = createStore<string | null>(null)
  .on(updateStatusFx.doneData, (_, status) => status.id)
  .reset([statusEditOpened, statusUpdateRequested, logoutRequested, sessionExpired]);
export const $deletedStatusId = createStore<string | null>(null)
  .on(deleteStatusFx.done, (_, { params }) => params)
  .reset([statusOpened, statusDeleteRequested, logoutRequested, sessionExpired]);
export const $isStatusCreating = createStatusFx.pending;
export const $isStatusUpdating = updateStatusFx.pending;
export const $isStatusDeleting = deleteStatusFx.pending;

sample({
  clock: myStatusesOpened,
  source: $currentUser,
  filter: (user) => user !== null,
  fn: (user) => user?.id ?? '',
  target: getMyStatusesFx,
});
sample({ clock: [statusOpened, statusEditOpened], target: getStatusFx });
sample({ clock: statusChangedRemotely, target: getStatusFx });
sample({ clock: statusCreateRequested, source: createStatusFx.pending, filter: (pending) => !pending, fn: (_, input) => input, target: createStatusFx });
sample({ clock: statusUpdateRequested, source: updateStatusFx.pending, filter: (pending) => !pending, fn: (_, input) => input, target: updateStatusFx });
sample({ clock: statusDeleteRequested, source: deleteStatusFx.pending, filter: (pending) => !pending, fn: (_, id) => id, target: deleteStatusFx });
