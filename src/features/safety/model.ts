import { createEffect, createEvent, createStore, sample } from 'effector';
import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { getFriends, type SocialUser } from '@/features/friends/api';
import { getLocations } from '@/features/location/api';
import { locationRemoteChanged } from '@/features/location/model';
import { getSafeWalk, listSafeWalks, startSafeWalk, finishSafeWalk, type SafeWalk } from './api';

type State = { userId: string | null; items: SafeWalk[]; friends: SocialUser[]; sharing: boolean; selected: SafeWalk | null; detailId: string | null; loading: boolean; detailLoading: boolean; busy: boolean; error: string | null; detailError: string | null; actionError: string | null };
const initial: State = { userId: null, items: [], friends: [], sharing: false, selected: null, detailId: null, loading: false, detailLoading: false, busy: false, error: null, detailError: null, actionError: null };
export const safeWalkOpened = createEvent();
export const safeWalkDetailOpened = createEvent<string>();
export const safeWalkDetailClosed = createEvent();
export const safeWalkStartRequested = createEvent<string[]>();
export const safeWalkFinishRequested = createEvent<string>();
export const safeWalkRemoteChanged = createEvent<string>();
let listRevision = 0;
let detailRevision = 0;
const listFx = createEffect(async ({ userId, revision }: { userId: string; revision: number }) => {
  const [items, friends, locations] = await Promise.all([listSafeWalks(), getFriends(), getLocations()]);
  const visible = new Set(locations.items.map((item) => item.userId));
  return { userId, revision, items, friends: friends.items.filter((friend) => visible.has(friend.id)), sharing: visible.has(userId) };
});
const detailFx = createEffect(async ({ userId, id, revision }: { userId: string; id: string; revision: number }) => ({ userId, id, revision, walk: await getSafeWalk(id) }));
const startFx = createEffect(async ({ userId, ids }: { userId: string; ids: string[] }) => ({ userId, walk: await startSafeWalk({ observerIds: ids }) }));
const finishFx = createEffect(async ({ userId, id }: { userId: string; id: string }) => ({ userId, walk: await finishSafeWalk(id) }));
const message = (error: Error) => error.message || 'Ошибка сети. Попробуйте ещё раз';

export const $safeWalk = createStore<State>(initial)
  .on(listFx, (state, { userId }) => ({ ...state, userId, loading: true, error: null, items: state.userId === userId ? state.items : [], friends: state.userId === userId ? state.friends : [], selected: state.userId === userId ? state.selected : null }))
  .on(listFx.doneData, (state, data) => state.userId === data.userId && data.revision === listRevision ? { ...state, loading: false, items: data.items, friends: data.friends, sharing: data.sharing } : state)
  .on(listFx.fail, (state, { params, error }) => state.userId === params.userId && params.revision === listRevision ? { ...state, loading: false, error: message(error) } : state)
  .on(detailFx, (state, { userId, id }) => ({ ...state, userId, detailId: id, detailLoading: true, detailError: null, selected: state.userId === userId && state.selected?.id === id ? state.selected : null }))
  .on(detailFx.doneData, (state, data) => state.userId === data.userId && state.detailId === data.id && data.revision === detailRevision ? { ...state, detailLoading: false, selected: data.walk } : state)
  .on(detailFx.fail, (state, { params, error }) => state.userId === params.userId && state.detailId === params.id && params.revision === detailRevision ? { ...state, detailLoading: false, selected: null, detailError: message(error) } : state)
  .on(safeWalkDetailClosed, (state) => ({ ...state, detailId: null, selected: null, detailLoading: false, detailError: null }))
  .on([startFx, finishFx], (state) => ({ ...state, busy: true, actionError: null }))
  .on([startFx.doneData, finishFx.doneData], (state, { userId, walk }) => state.userId === userId ? { ...state, busy: false, selected: walk, items: [walk, ...state.items.filter((item) => item.id !== walk.id)] } : state)
  .on([startFx.fail, finishFx.fail], (state, { params, error }) => state.userId === params.userId ? { ...state, busy: false, actionError: message(error) } : state)
  .reset([logoutRequested, sessionExpired]);

sample({ clock: safeWalkOpened, source: $currentUser, filter: (user) => !!user,
  fn: (user) => ({ userId: user?.id ?? '', revision: ++listRevision }), target: listFx });
sample({ clock: safeWalkDetailOpened, source: $currentUser, filter: (user) => !!user,
  fn: (user, id) => ({ userId: user?.id ?? '', id, revision: ++detailRevision }), target: detailFx });
sample({ clock: safeWalkStartRequested, source: { user: $currentUser, state: $safeWalk },
  filter: ({ user, state }, ids) => !!user && !state.busy && !state.items.some((item) => item.owner.id === user.id && !item.finishedAt) && ids.length > 0,
  fn: ({ user }, ids) => ({ userId: user?.id ?? '', ids }), target: startFx });
sample({ clock: safeWalkFinishRequested, source: { user: $currentUser, state: $safeWalk },
  filter: ({ user, state }, id) => !!user && !state.busy && (state.selected?.id === id && state.selected.owner.id === user.id && !state.selected.finishedAt
    || state.items.some((item) => item.id === id && item.owner.id === user.id && !item.finishedAt)),
  fn: ({ user }, id) => ({ userId: user?.id ?? '', id }), target: finishFx });
sample({ clock: safeWalkRemoteChanged, target: safeWalkOpened });
sample({ clock: [startFx.doneData, finishFx.doneData], target: safeWalkOpened });
sample({ clock: safeWalkRemoteChanged, source: $safeWalk, filter: (state, id) => state.selected?.id === id,
  fn: (_, id) => id, target: safeWalkDetailOpened });
sample({ clock: locationRemoteChanged, source: $safeWalk, filter: (state) => !!state.selected,
  fn: (state) => state.selected?.id ?? '', target: safeWalkDetailOpened });
