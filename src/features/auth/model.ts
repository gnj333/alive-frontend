import { createEffect, createEvent, createStore, sample } from 'effector';

import { ApiError } from '@/shared/api/ApiError';
import { setSessionExpiredHandler } from '@/shared/api/client';
import type { AuthUser } from '@/shared/api/session';
import { getMe, login, logout, register, restoreSession } from './api';
import type { LoginForm, RegisterForm } from './schema';

export const authRestoreRequested = createEvent();
export const loginRequested = createEvent<LoginForm>();
export const registerRequested = createEvent<RegisterForm>();
export const logoutRequested = createEvent();
const sessionExpired = createEvent();

const restoreSessionFx = createEffect(restoreSession);
const loginFx = createEffect(login);
const registerFx = createEffect(register);
const logoutFx = createEffect(logout);
const reloadCurrentUserFx = createEffect(getMe);

export const $currentUser = createStore<AuthUser | null>(null)
  .on([loginFx.doneData, registerFx.doneData, reloadCurrentUserFx.doneData], (_, user) => user)
  .on(restoreSessionFx.doneData, (_, user) => user)
  .reset([logoutFx.finally, sessionExpired]);

export const $isAuthenticated = $currentUser.map(Boolean);
export const $isSessionRestored = createStore(false)
  .on(restoreSessionFx.finally, () => true)
  .on([loginFx.done, registerFx.done], () => true);
export const $isAuthSubmitting = createStore(false)
  .on([loginFx, registerFx, logoutFx], () => true)
  .on([loginFx.finally, registerFx.finally, logoutFx.finally], () => false);
export const $authError = createStore<string | null>(null)
  .on([loginFx.failData, registerFx.failData], (_, error) =>
    error instanceof ApiError ? error.message : 'Произошла непредвиденная ошибка',
  )
  .reset([loginRequested, registerRequested]);

sample({ clock: authRestoreRequested, filter: restoreSessionFx.pending.map((pending) => !pending), target: restoreSessionFx });
sample({ clock: loginRequested, target: loginFx });
sample({ clock: registerRequested, target: registerFx });
sample({ clock: logoutRequested, target: logoutFx });

setSessionExpiredHandler(sessionExpired);
