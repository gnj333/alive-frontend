import { createEffect, createEvent, createStore, sample } from 'effector';
import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { closeSos, getSos, listSos, sendSos, type SosEvent } from './sosApi';

type State = { userId: string | null; items: SosEvent[]; selected: SosEvent | null; detailId: string | null;
  loading: boolean; detailLoading: boolean; busy: boolean; error: string | null; detailError: string | null;
  actionError: string | null; sentId: string | null; alertId: string | null };
const initial: State = { userId: null, items: [], selected: null, detailId: null, loading: false, detailLoading: false,
  busy: false, error: null, detailError: null, actionError: null, sentId: null, alertId: null };
export const sosOpened = createEvent();
export const sosDetailOpened = createEvent<string>();
export const sosDetailClosed = createEvent();
export const sosSendRequested = createEvent();
export const sosCloseRequested = createEvent<{ id: string; state: 'resolved' | 'cancelled' }>();
export const sosRemoteChanged = createEvent<string>();
export const sosSentHandled = createEvent();
export const sosAlertDismissed = createEvent();
let listRevision = 0;
let detailRevision = 0;
const listFx = createEffect(async ({ userId, revision }: { userId: string; revision: number }) => ({ userId, revision, items: await listSos() }));
const detailFx = createEffect(async ({ userId, id, revision }: { userId: string; id: string; revision: number }) => ({ userId, id, revision, event: await getSos(id) }));
const sendFx = createEffect(async (userId: string) => ({ userId, event: await sendSos() }));
const closeFx = createEffect(async ({ userId, id, state }: { userId: string; id: string; state: 'resolved' | 'cancelled' }) => ({ userId, event: await closeSos(id, state) }));
const remoteFx = createEffect(async ({ userId, id }: { userId: string; id: string }) => ({ userId, id, event: await getSos(id) }));
const message = (error: Error) => error.message || 'Ошибка сети. Попробуйте ещё раз';

export const $sos = createStore<State>(initial)
  .on(listFx, (state, { userId }) => ({ ...state, userId, loading: true, error: null, items: state.userId === userId ? state.items : [] }))
  .on(listFx.doneData, (state, data) => state.userId === data.userId && data.revision === listRevision ? { ...state, loading: false, items: data.items } : state)
  .on(listFx.fail, (state, { params, error }) => state.userId === params.userId && params.revision === listRevision ? { ...state, loading: false, error: message(error) } : state)
  .on(detailFx, (state, { userId, id }) => ({ ...state, userId, detailId: id, detailLoading: true, detailError: null,
    selected: state.userId === userId && state.selected?.id === id ? state.selected : null }))
  .on(detailFx.doneData, (state, data) => state.userId === data.userId && state.detailId === data.id && data.revision === detailRevision ? { ...state, selected: data.event, detailLoading: false } : state)
  .on(detailFx.fail, (state, { params, error }) => state.userId === params.userId && state.detailId === params.id && params.revision === detailRevision ? { ...state, selected: null, detailLoading: false, detailError: message(error) } : state)
  .on(sosDetailClosed, (state) => ({ ...state, selected: null, detailId: null, detailError: null }))
  .on([sendFx, closeFx], (state) => ({ ...state, busy: true, actionError: null }))
  .on(sendFx.doneData, (state, { userId, event }) => state.userId === userId ? { ...state, busy: false, sentId: event.id, items: [event, ...state.items] } : state)
  .on(closeFx.doneData, (state, { userId, event }) => state.userId === userId ? { ...state, busy: false, selected: event, items: state.items.map((item) => item.id === event.id ? event : item) } : state)
  .on([sendFx.fail, closeFx.fail], (state, { params, error }) => state.userId === (typeof params === 'string' ? params : params.userId) ? { ...state, busy: false, actionError: message(error) } : state)
  .on(sosSentHandled, (state) => ({ ...state, sentId: null }))
  .on(remoteFx.doneData, (state, { userId, id, event }) => state.userId === userId ? {
    ...state, alertId: event.state === 'active' && event.owner.id !== userId ? id : state.alertId === id ? null : state.alertId,
  } : state)
  .on(sosAlertDismissed, (state) => ({ ...state, alertId: null }))
  .reset([logoutRequested, sessionExpired]);

sample({ clock: sosOpened, source: $currentUser, filter: Boolean, fn: (user) => ({ userId: user?.id ?? '', revision: ++listRevision }), target: listFx });
sample({ clock: sosDetailOpened, source: $currentUser, filter: Boolean, fn: (user, id) => ({ userId: user?.id ?? '', id, revision: ++detailRevision }), target: detailFx });
sample({ clock: sosSendRequested, source: { user: $currentUser, state: $sos }, filter: ({ user, state }) => !!user && !state.busy,
  fn: ({ user }) => user?.id ?? '', target: sendFx });
sample({ clock: sosCloseRequested, source: { user: $currentUser, state: $sos }, filter: ({ user, state }) => !!user && !state.busy,
  fn: ({ user }, data) => ({ userId: user?.id ?? '', ...data }), target: closeFx });
sample({ clock: sosRemoteChanged, target: sosOpened });
sample({ clock: sosRemoteChanged, source: $currentUser, filter: Boolean,
  fn: (user, id) => ({ userId: user?.id ?? '', id }), target: remoteFx });
sample({ clock: sosRemoteChanged, source: $sos, filter: (state, id) => state.detailId === id, fn: (_, id) => id, target: sosDetailOpened });
