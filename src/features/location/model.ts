import { createEffect, createEvent, createStore, sample } from 'effector';
import * as ExpoLocation from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Linking, Platform } from 'react-native';

import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { ApiError } from '@/shared/api/ApiError';
import { getBackgroundConfig, startBackgroundUpdates, stopBackgroundUpdates } from './backgroundTask';
import { deleteLocation, getLocations, getSharing, putLocation, setSharing,
  type Location, type LocationInput, type MapLocation, type Sharing } from './api';

type Account = { userId: string };
type LoadAccount = Account & { revision: number; preserveError?: boolean };
type LocationState = { userId: string | null; locations: Location[]; mapItems: MapLocation[];
  sharing: Sharing | null; loaded: boolean; loading: boolean; error: string | null; revision: number; paused: boolean };

export const locationOpened = createEvent();
export const locationModeRequested = createEvent<'off' | 'foreground' | 'always'>();
export const locationSampled = createEvent<Pick<LocationInput, 'latitude' | 'longitude' | 'accuracy'>>();
export const locationRemoteChanged = createEvent();
export const locationPermissionRevoked = createEvent();
const locationRecoveryRequested = createEvent();
const $locationSuspended = createStore(false)
  .on([logoutRequested, sessionExpired], () => true)
  .on($currentUser.updates, (_, user) => user === null);

const getLocationsFx = createEffect(async ({ userId, revision }: LoadAccount) => {
  const [data, sharing] = await Promise.all([getLocations(), getSharing()]);
  return { userId, revision, data, sharing };
});

const changeModeFx = createEffect(async ({ userId, mode }: Account & { mode: 'off' | 'foreground' | 'always' }) => {
  if (mode === 'off') {
    await stopBackgroundUpdates();
    await deleteLocation();
    return { userId, sharing: { mode: 'off' as const, revision: null }, location: null };
  }
  const foreground = await ExpoLocation.requestForegroundPermissionsAsync();
  if (foreground.status !== 'granted') throw new Error('Разрешите доступ к геолокации в настройках устройства');
  if (mode === 'always') {
    if (Platform.OS === 'web') throw new Error('Режим «Всегда» доступен только в приложении для iOS и Android');
    if (!await TaskManager.isAvailableAsync()) throw new Error('Режим «Всегда» требует нативную сборку приложения');
    const background = await ExpoLocation.requestBackgroundPermissionsAsync();
    if (background.status !== 'granted') throw new Error('Фоновый доступ не разрешён. Откройте системные настройки, чтобы включить его.');
  }
  if ($currentUser.getState()?.id !== userId || $locationSuspended.getState()) throw new Error('Сессия изменилась');
  // A failed GPS reading must not rotate consent or invalidate an already running task.
  const position = await ExpoLocation.getCurrentPositionAsync({ accuracy: ExpoLocation.Accuracy.Balanced })
    .catch(() => { throw new Error('Не удалось определить местоположение. Проверьте геолокацию устройства и повторите попытку.'); });
  if ($currentUser.getState()?.id !== userId || $locationSuspended.getState()) throw new Error('Сессия изменилась');
  const previous = $locationState.getState().sharing;
  const sharing = await setSharing(mode);
  try {
    await stopBackgroundUpdates();
    if (!sharing.revision) throw new Error('Сервер не подтвердил режим передачи');
    if ($currentUser.getState()?.id !== userId || $locationSuspended.getState()) throw new Error('Сессия изменилась');
    const location = await putLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude,
      accuracy: position.coords.accuracy, revision: sharing.revision, source: 'foreground' });
    if (mode === 'always') await startBackgroundUpdates({ userId, revision: sharing.revision });
    return { userId, sharing, location };
  } catch (error) {
    if ($currentUser.getState()?.id === userId) {
      if (previous?.mode !== 'off' && previous) await setSharing('foreground');
      else await deleteLocation();
    }
    throw error;
  }
});

const updateFx = createEffect(async ({ userId, input }: Account & { input: LocationInput }) => {
  if ($currentUser.getState()?.id !== userId || $locationSuspended.getState()) return null;
  return { userId, location: await putLocation(input) };
});

const reconcileFx = createEffect(async ({ userId, sharing }: Account & { sharing: Sharing }) => {
  if ($currentUser.getState()?.id !== userId || $locationSuspended.getState()) return;
  const config = await getBackgroundConfig();
  if (sharing.mode !== 'always' || !sharing.revision) {
    await stopBackgroundUpdates();
    if (sharing.mode === 'foreground') {
      const foreground = await ExpoLocation.getForegroundPermissionsAsync();
      if (foreground.status !== 'granted' && $currentUser.getState()?.id === userId) {
        await deleteLocation();
        locationPermissionRevoked();
      }
    }
    return;
  }
  const foreground = await ExpoLocation.getForegroundPermissionsAsync();
  const background = await ExpoLocation.getBackgroundPermissionsAsync();
  if (foreground.status !== 'granted' || background.status !== 'granted') {
    await stopBackgroundUpdates();
    if ($currentUser.getState()?.id === userId && !$locationSuspended.getState()) {
      if (foreground.status === 'granted') await setSharing('foreground');
      else await deleteLocation();
      locationPermissionRevoked();
    }
    return;
  }
  if (config?.userId !== userId || config.revision !== sharing.revision) {
    await stopBackgroundUpdates();
    if ($currentUser.getState()?.id === userId && !$locationSuspended.getState() && !$locationState.getState().paused && !changeModeFx.pending.getState()) {
      await setSharing('foreground');
      locationOpened();
    }
    return;
  }
  if ($currentUser.getState()?.id !== userId || $locationSuspended.getState() || $locationState.getState().paused) return;
  if ($currentUser.getState()?.id !== userId || $locationSuspended.getState() || $locationState.getState().paused || changeModeFx.pending.getState()) return;
  await startBackgroundUpdates({ userId, revision: sharing.revision });
});

const stopOnLogoutFx = createEffect(async () => { await stopBackgroundUpdates(); });
const message = (error: Error) => error instanceof ApiError ? error.message : error.message || 'Не удалось определить местоположение';
const initial: LocationState = { userId: null, locations: [], mapItems: [], sharing: null,
  loaded: false, loading: false, error: null, revision: 0, paused: false };
export const $locationState = createStore<LocationState>(initial)
  .on(locationOpened, (state) => ({ ...state, revision: state.revision + 1 }))
  .on(locationRecoveryRequested, (state) => ({ ...state, revision: state.revision + 1 }))
  .on(getLocationsFx, (state, { userId, preserveError }) => ({ ...state, userId, loading: true,
    error: preserveError || state.error?.startsWith('Доступ к геолокации отозван') ? state.error : null,
    revision: state.userId === userId ? state.revision : 0,
    locations: state.userId === userId ? state.locations : [], mapItems: state.userId === userId ? state.mapItems : [],
    sharing: state.userId === userId ? state.sharing : null, loaded: state.userId === userId && state.loaded }))
  .on(getLocationsFx.doneData, (state, { userId, revision, data, sharing }) => state.userId === userId && state.revision === revision
    ? { ...state, locations: data.items, mapItems: data.items, sharing, loading: false, loaded: true } : state)
  .on(getLocationsFx.fail, (state, { params, error }) => state.userId === params.userId && state.revision === params.revision
    ? { ...state, loading: false, mapItems: [], error: message(error) } : state)
  .on(changeModeFx.doneData, (state, { userId, sharing, location }) => state.userId === userId
    ? { ...state, sharing, locations: location ? [...state.locations.filter((item) => item.userId !== userId), location]
      : state.locations.filter((item) => item.userId !== userId),
      mapItems: sharing.mode === 'off' ? state.mapItems.filter((item) => item.userId !== userId) : state.mapItems,
      loaded: true, loading: false, revision: state.revision + 1, error: null, paused: false } : state)
  .on(updateFx.doneData, (state, result) => result && state.userId === result.userId
    ? { ...state, locations: [...state.locations.filter((item) => item.userId !== result.userId), result.location],
      loaded: true, revision: state.revision + 1 } : state)
  .on([changeModeFx.fail, updateFx.fail, reconcileFx.fail], (state, { error }) => ({ ...state, error: message(error) }))
  .on(locationPermissionRevoked, (state) => ({ ...state, error: 'Доступ к геолокации отозван. Фоновая передача остановлена.', revision: state.revision + 1 }))
  .on(locationModeRequested, (state, mode) => ({ ...state, error: null, paused: mode === 'off' }))
  .reset([logoutRequested, sessionExpired]);

export const $locationBusy = changeModeFx.pending;
export const openLocationSystemSettings = () => Linking.openSettings();

sample({ clock: locationOpened, source: { user: $currentUser, state: $locationState },
  filter: ({ user }) => user !== null && !$locationSuspended.getState(),
  fn: ({ user, state }) => ({ userId: user?.id ?? '', revision: state.userId === user?.id ? state.revision : 0 }), target: getLocationsFx });
sample({ clock: locationRecoveryRequested, source: { user: $currentUser, state: $locationState },
  filter: ({ user }) => user !== null && !$locationSuspended.getState(),
  fn: ({ user, state }) => ({ userId: user?.id ?? '', revision: state.userId === user?.id ? state.revision : 0, preserveError: true }), target: getLocationsFx });
sample({ clock: locationRemoteChanged, target: locationOpened });
sample({ clock: [changeModeFx.doneData, locationPermissionRevoked], target: locationOpened });
sample({ clock: changeModeFx.fail, source: $currentUser,
  filter: (user, { params }) => user?.id === params.userId && !$locationSuspended.getState(),
  target: locationRecoveryRequested });
sample({ clock: locationModeRequested, source: { user: $currentUser, busy: $locationBusy },
  filter: ({ user, busy }) => user !== null && !busy && !$locationSuspended.getState(),
  fn: ({ user }, mode) => ({ userId: user?.id ?? '', mode }), target: changeModeFx });
sample({ clock: locationSampled, source: { user: $currentUser, state: $locationState, busy: $locationBusy, updating: updateFx.pending },
  filter: ({ user, state, busy, updating }) => !!user && !$locationSuspended.getState() && !busy && !updating && !state.paused && state.userId === user.id && !!state.sharing?.revision && state.sharing.mode !== 'off',
  fn: ({ user, state }, input) => ({ userId: user?.id ?? '', input: { ...input, revision: state.sharing?.revision ?? '', source: 'foreground' as const } }), target: updateFx });
sample({ clock: getLocationsFx.doneData, source: $currentUser,
  filter: (user, result) => user?.id === result.userId && !$locationSuspended.getState() && !$locationState.getState().paused && !changeModeFx.pending.getState() && !reconcileFx.pending.getState(),
  fn: (_, result) => ({ userId: result.userId, sharing: result.sharing }), target: reconcileFx });
sample({ clock: [logoutRequested, sessionExpired], target: stopOnLogoutFx });
