import { createEffect, createEvent, createStore, sample } from 'effector';

import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { getDevicePushToken } from './notificationDevice';
import { savePushToken } from './api';

export const pushRegistrationRequested = createEvent();
const $authenticatedUserId = $currentUser.map((user) => user?.id ?? '');
const registerFx = createEffect(async (userId: string) => {
  const token = await getDevicePushToken();
  if (!token || $currentUser.getState()?.id !== userId) return { userId, state: 'unavailable' as const };
  await savePushToken({ token });
  return { userId, state: 'enabled' as const };
});

export const $pushState = createStore<'idle' | 'loading' | 'enabled' | 'unavailable'>('idle')
  .on(registerFx, () => 'loading')
  .on(registerFx.doneData, (_, result) => result.state)
  .on(registerFx.fail, () => 'idle')
  .reset([logoutRequested, sessionExpired]);
export const $pushError = createStore<string | null>(null)
  .on(registerFx.failData, (_, error) => error instanceof Error ? error.message : 'Не удалось подключить уведомления')
  .reset([pushRegistrationRequested, logoutRequested, sessionExpired]);

sample({ clock: pushRegistrationRequested, source: { userId: $authenticatedUserId, pending: registerFx.pending },
  filter: ({ userId, pending }) => userId !== '' && !pending,
  fn: ({ userId }) => userId, target: registerFx });
sample({ clock: registerFx.finally, source: $authenticatedUserId,
  filter: (userId, result) => userId !== '' && userId !== result.params, target: registerFx });
