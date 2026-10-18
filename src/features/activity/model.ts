import { createEffect, createEvent, createStore, sample } from 'effector';

import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { getHeartbeat, type Heartbeat } from '@/features/heartbeat/api';
import { getUserStatuses, type Status } from '@/features/statuses/api';
import { ApiError } from '@/shared/api/ApiError';

export const activityOpened = createEvent<string>();
let latestRequest = 0;

type ActivityState = {
  userId: string | null;
  viewerId: string | null;
  loading: boolean;
  status: Status | null;
  heartbeat: Heartbeat | null;
  statusError: string | null;
  heartbeatError: string | null;
  heartbeatUnavailable: boolean;
};

const initialState: ActivityState = {
  userId: null, viewerId: null, loading: false, status: null, heartbeat: null,
  statusError: null, heartbeatError: null, heartbeatUnavailable: false,
};

const loadFx = createEffect(async ({ userId, viewerId }: { userId: string; viewerId: string }) => {
  const requestId = ++latestRequest;
  const [statuses, heartbeat] = await Promise.allSettled([getUserStatuses(userId), getHeartbeat(userId)]);
  return { userId, viewerId, requestId, statuses, heartbeat };
});

export const $activity = createStore<ActivityState>(initialState)
  .on(loadFx, (_, { userId, viewerId }) => ({ ...initialState, userId, viewerId, loading: true }))
  .on(loadFx.doneData, (state, { userId, viewerId, requestId, statuses, heartbeat }) => {
    if (requestId !== latestRequest || state.userId !== userId || state.viewerId !== viewerId || $currentUser.getState()?.id !== viewerId) return state;
    return {
      ...state,
      loading: false,
      status: statuses.status === 'fulfilled' ? statuses.value.items[0] ?? null : null,
      statusError: statuses.status === 'rejected' && !(statuses.reason instanceof ApiError && statuses.reason.code === 'USER_NOT_FOUND')
        ? 'Не удалось загрузить статус' : null,
      heartbeat: heartbeat.status === 'fulfilled' ? heartbeat.value : null,
      heartbeatUnavailable: heartbeat.status === 'rejected' && heartbeat.reason instanceof ApiError && heartbeat.reason.code === 'HEARTBEAT_NOT_FOUND',
      heartbeatError: heartbeat.status === 'rejected' && !(heartbeat.reason instanceof ApiError && heartbeat.reason.code === 'HEARTBEAT_NOT_FOUND')
        ? 'Не удалось загрузить показатели активности' : null,
    };
  })
  .reset([logoutRequested, sessionExpired]);

sample({
  clock: activityOpened,
  source: $currentUser,
  filter: (user) => user !== null,
  fn: (user, userId) => ({ userId, viewerId: user?.id ?? '' }),
  target: loadFx,
});
