import { createEffect, createEvent, createStore, sample } from 'effector';

import { $currentUser, logoutRequested, sessionExpired } from '@/features/auth/model';
import { getGroupMembers, getGroups, type Group, type GroupMember } from '@/features/groups/api';
import { getHeartbeat, type Heartbeat } from '@/features/heartbeat/api';
import { getLocations } from '@/features/location/api';
import { getUserStatuses, type Status } from '@/features/statuses/api';
import { ApiError } from '@/shared/api/ApiError';

export type FamilyPerson = {
  member: GroupMember;
  status: Status | null;
  heartbeat: Heartbeat | null;
  locationAvailable: boolean;
  error: boolean;
};
type FamilyGroup = { group: Group; people: FamilyPerson[]; error: boolean };
type FamilyState = { viewerId: string | null; groups: FamilyGroup[]; loading: boolean; error: string | null; locationError: boolean };
const initial: FamilyState = { viewerId: null, groups: [], loading: false, error: null, locationError: false };

export const familyOpened = createEvent();
let latestRequest = 0;

const loadFx = createEffect(async ({ viewerId, requestId }: { viewerId: string; requestId: number }) => {
  const { items } = await getGroups();
  const families = items.filter((group) => group.kind === 'family');
  const [locations, ...members] = await Promise.all([
    getLocations().then((result) => result.items).catch(() => null),
    ...families.map((group) => getGroupMembers(group.id).then((result) => result.items).catch(() => null)),
  ]);
  const groups: FamilyGroup[] = await Promise.all(families.map(async (group, index) => {
    const groupMembers = members[index];
    if (!groupMembers) return { group, people: [], error: true };
    const people = await Promise.all(groupMembers.map(async (member): Promise<FamilyPerson> => {
      const [statuses, heartbeat] = await Promise.allSettled([
        getUserStatuses(member.user.id), getHeartbeat(member.user.id),
      ]);
      const statusUnavailable = statuses.status === 'rejected' && statuses.reason instanceof ApiError && statuses.reason.code === 'USER_NOT_FOUND';
      const heartbeatUnavailable = heartbeat.status === 'rejected' && heartbeat.reason instanceof ApiError && heartbeat.reason.code === 'HEARTBEAT_NOT_FOUND';
      return {
        member,
        status: statuses.status === 'fulfilled' ? statuses.value.items[0] ?? null : null,
        heartbeat: heartbeat.status === 'fulfilled' ? heartbeat.value : null,
        locationAvailable: locations?.some((item) => item.userId === member.user.id) ?? false,
        error: (statuses.status === 'rejected' && !statusUnavailable) || (heartbeat.status === 'rejected' && !heartbeatUnavailable),
      };
    }));
    return { group, people, error: false };
  }));
  return { viewerId, requestId, groups, locationError: locations === null };
});

export const $family = createStore<FamilyState>(initial)
  .on(loadFx, (_, { viewerId }) => ({ ...initial, viewerId, loading: true }))
  .on(loadFx.doneData, (state, result) => state.viewerId === result.viewerId && result.requestId === latestRequest && $currentUser.getState()?.id === result.viewerId
    ? { ...state, loading: false, groups: result.groups, locationError: result.locationError } : state)
  .on(loadFx.fail, (state, { params, error }) => state.viewerId === params.viewerId && params.requestId === latestRequest && $currentUser.getState()?.id === params.viewerId
    ? { ...state, loading: false, error: error instanceof ApiError ? error.message : 'Не удалось загрузить семью' } : state)
  .reset([logoutRequested, sessionExpired]);

sample({ clock: familyOpened, source: $currentUser, filter: (user) => user !== null,
  fn: (user) => ({ viewerId: user?.id ?? '', requestId: ++latestRequest }), target: loadFx });
