import { createEffect, createEvent, createStore, sample } from 'effector';
import * as Battery from 'expo-battery';

import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { ApiError } from '@/shared/api/ApiError';
import { getHeartbeat, sendHeartbeat, type Heartbeat } from './api';

export const heartbeatActive = createEvent();
export const heartbeatOpened = createEvent<string>();

const sendFx = createEffect(async (userId: string) => {
  let batteryLevel: number | null = null;
  try {
    const level = await Battery.getBatteryLevelAsync();
    if (level >= 0 && level <= 1) batteryLevel = Math.round(level * 100);
  } catch { /* Battery is unavailable on some devices and web browsers. */ }
  if ($currentUser.getState()?.id !== userId) return;
  await sendHeartbeat({ batteryLevel });
});

const loadFx = createEffect(async ({ userId, viewerId }: { userId: string; viewerId: string }) => ({
  userId, viewerId, heartbeat: await getHeartbeat(userId),
}));

type HeartbeatState = { userId: string | null; viewerId: string | null; data: Heartbeat | null; loading: boolean; error: string | null; unavailable: boolean };
export const $heartbeat = createStore<HeartbeatState>({ userId: null, viewerId: null, data: null, loading: false, error: null, unavailable: false })
  .on(loadFx, (_, { userId, viewerId }) => ({ userId, viewerId, data: null, loading: true, error: null, unavailable: false }))
  .on(loadFx.doneData, (state, result) => state.userId === result.userId && state.viewerId === result.viewerId && $currentUser.getState()?.id === result.viewerId
    ? { ...state, data: result.heartbeat, loading: false } : state)
  .on(loadFx.fail, (state, { params, error }) => state.userId === params.userId && state.viewerId === params.viewerId && $currentUser.getState()?.id === params.viewerId
    ? { ...state, loading: false, unavailable: error instanceof ApiError && error.code === 'HEARTBEAT_NOT_FOUND',
      error: error instanceof ApiError && error.code === 'HEARTBEAT_NOT_FOUND' ? null : error.message || 'Не удалось загрузить активность' } : state)
  .reset([logoutRequested, sessionExpired]);

sample({ clock: heartbeatActive, source: $currentUser, filter: (user) => user !== null && !sendFx.pending.getState(),
  fn: (user) => user?.id ?? '', target: sendFx });
sample({ clock: heartbeatOpened, source: $currentUser, filter: (user) => user !== null,
  fn: (user, userId) => ({ userId, viewerId: user?.id ?? '' }), target: loadFx });
sample({ clock: sendFx.done, source: { user: $currentUser, state: $heartbeat },
  filter: ({ user, state }, { params }) => user?.id === params && state.userId === params,
  fn: ({ user }) => ({ userId: user?.id ?? '', viewerId: user?.id ?? '' }), target: loadFx });
