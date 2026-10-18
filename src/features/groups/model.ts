import { createEffect, createEvent, createStore, sample } from 'effector';

import { logoutRequested, sessionExpired } from '@/features/auth/model';
import { getFriends, type SocialUser } from '@/features/friends/api';
import { ApiError } from '@/shared/api/ApiError';
import {
  addGroupMember,
  createGroup,
  deleteGroup,
  getGroup,
  getGroupMembers,
  getGroups,
  removeGroupMember,
  renameGroup,
  type CreateGroupInput,
  type Group,
  type GroupMember,
  type GroupPermissions,
  type RenameGroupInput,
  updateGroupPermissions,
} from './api';

type GroupAction = { groupId: string };
type RenameAction = GroupAction & RenameGroupInput;
type PermissionsAction = GroupAction & GroupPermissions;
type MemberAction = GroupAction & { userId: string };
type DetailState = { groupId: string | null; group: Group | null; error: string | null; loading: boolean };
type MembersState = { groupId: string | null; members: GroupMember[]; error: string | null; loading: boolean };
type FriendsState = { groupId: string | null; friends: SocialUser[]; error: string | null; loading: boolean };

export const groupsOpened = createEvent();
export const createGroupOpened = createEvent();
export const groupEditOpened = createEvent<string>();
export const groupMembersOpened = createEvent<string>();
export const groupPrivacyOpened = createEvent<string>();
export const groupCreateRequested = createEvent<CreateGroupInput>();
export const groupRenameRequested = createEvent<RenameAction>();
export const groupPermissionsUpdateRequested = createEvent<PermissionsAction>();
export const groupDeleteRequested = createEvent<GroupAction>();
export const groupMemberAddRequested = createEvent<MemberAction>();
export const groupMemberRemoveRequested = createEvent<MemberAction>();

const getGroupsFx = createEffect(getGroups);
const createGroupFx = createEffect(createGroup);
const getGroupFx = createEffect(getGroup);
const renameGroupFx = createEffect(({ groupId, name }: RenameAction) => renameGroup(groupId, { name }));
const updateGroupPermissionsFx = createEffect(({ groupId, ...permissions }: PermissionsAction) =>
  updateGroupPermissions(groupId, permissions));
const deleteGroupFx = createEffect(({ groupId }: GroupAction) => deleteGroup(groupId));
const getMembersFx = createEffect(getGroupMembers);
const getCurrentFriendsFx = createEffect((_groupId: string) => getFriends());
const addMemberFx = createEffect(({ groupId, userId }: MemberAction) => addGroupMember(groupId, userId));
const removeMemberFx = createEffect(({ groupId, userId }: MemberAction) => removeGroupMember(groupId, userId));

const errorMessage = (error: Error) =>
  error instanceof ApiError ? error.message : 'Произошла непредвиденная ошибка';
const memberActionKey = ({ groupId, userId }: MemberAction) => `${groupId}:${userId}`;

export const $groups = createStore<Group[]>([])
  .on(getGroupsFx.doneData, (_, result) => result.items)
  .on(createGroupFx.doneData, (groups, group) => [...groups, group])
  .on(renameGroupFx.doneData, (groups, group) => groups.map((item) => item.id === group.id ? group : item))
  .on(updateGroupPermissionsFx.doneData, (groups, group) => groups.map((item) => item.id === group.id ? group : item))
  .on(deleteGroupFx.done, (groups, { params }) => groups.filter((group) => group.id !== params.groupId))
  .on(addMemberFx.done, (groups, { params }) => groups.map((group) => group.id === params.groupId ? { ...group, memberCount: group.memberCount + 1 } : group))
  .on(removeMemberFx.done, (groups, { params }) => groups.map((group) => group.id === params.groupId ? { ...group, memberCount: Math.max(0, group.memberCount - 1) } : group))
  .reset([logoutRequested, sessionExpired]);
export const $groupsError = createStore<string | null>(null)
  .on(getGroupsFx.failData, (_, error) => errorMessage(error))
  .reset([groupsOpened, getGroupsFx.done, logoutRequested, sessionExpired]);
export const $isGroupsLoading = getGroupsFx.pending;

const $detailState = createStore<DetailState>({ groupId: null, group: null, error: null, loading: false })
  .on([groupEditOpened, groupMembersOpened, groupPrivacyOpened], (_, groupId) => ({ groupId, group: null, error: null, loading: true }))
  .on(getGroupFx.done, (state, { params, result }) => state.groupId === params ? { ...state, group: result, loading: false } : state)
  .on(getGroupFx.fail, (state, { params, error }) => state.groupId === params ? { ...state, error: errorMessage(error), loading: false } : state)
  .on(renameGroupFx.doneData, (state, group) => state.groupId === group.id ? { ...state, group } : state)
  .on(updateGroupPermissionsFx.doneData, (state, group) => state.groupId === group.id ? { ...state, group } : state)
  .on(addMemberFx.done, (state, { params }) => state.groupId === params.groupId && state.group
    ? { ...state, group: { ...state.group, memberCount: state.group.memberCount + 1 } }
    : state)
  .on(removeMemberFx.done, (state, { params }) => state.groupId === params.groupId && state.group
    ? { ...state, group: { ...state.group, memberCount: Math.max(0, state.group.memberCount - 1) } }
    : state)
  .reset([logoutRequested, sessionExpired]);
export const $selectedGroup = $detailState.map((state) => state.group);
export const $groupDetailsError = $detailState.map((state) => state.error);
export const $isGroupLoading = $detailState.map((state) => state.loading);

const $membersState = createStore<MembersState>({ groupId: null, members: [], error: null, loading: false })
  .on(groupMembersOpened, (_, groupId) => ({ groupId, members: [], error: null, loading: true }))
  .on(getMembersFx.done, (state, { params, result }) => state.groupId === params ? { ...state, members: result.items, loading: false } : state)
  .on(getMembersFx.fail, (state, { params, error }) => state.groupId === params ? { ...state, error: errorMessage(error), loading: false } : state)
  .on(addMemberFx.done, (state, { params, result }) => state.groupId === params.groupId && !state.members.some((member) => member.user.id === result.user.id)
    ? { ...state, members: [...state.members, result] }
    : state)
  .on(removeMemberFx.done, (state, { params }) => state.groupId === params.groupId
    ? { ...state, members: state.members.filter((member) => member.user.id !== params.userId) }
    : state)
  .reset([logoutRequested, sessionExpired]);
export const $groupMembers = $membersState.map((state) => state.members);
export const $groupMembersError = $membersState.map((state) => state.error);
export const $isGroupMembersLoading = $membersState.map((state) => state.loading);

const $friendsState = createStore<FriendsState>({ groupId: null, friends: [], error: null, loading: false })
  .on(groupMembersOpened, (_, groupId) => ({ groupId, friends: [], error: null, loading: true }))
  .on(getCurrentFriendsFx.done, (state, { params, result }) => state.groupId === params
    ? { ...state, friends: result.items, loading: false }
    : state)
  .on(getCurrentFriendsFx.fail, (state, { params, error }) => state.groupId === params
    ? { ...state, error: errorMessage(error), loading: false }
    : state)
  .reset([logoutRequested, sessionExpired]);
export const $availableFriends = $friendsState.map((state) => state.friends);
export const $availableFriendsError = $friendsState.map((state) => state.error);
export const $isAvailableFriendsLoading = $friendsState.map((state) => state.loading);

export const $groupSubmitError = createStore<string | null>(null)
  .on([createGroupFx.failData, renameGroupFx.failData, deleteGroupFx.failData], (_, error) => errorMessage(error))
  .reset([createGroupOpened, groupEditOpened, groupCreateRequested, groupRenameRequested, groupDeleteRequested, logoutRequested, sessionExpired]);
export const $createdGroupId = createStore<string | null>(null)
  .on(createGroupFx.doneData, (_, group) => group.id)
  .reset([createGroupOpened, groupCreateRequested, logoutRequested, sessionExpired]);
export const $deletedGroupId = createStore<string | null>(null)
  .on(deleteGroupFx.done, (_, { params }) => params.groupId)
  .reset([groupEditOpened, groupDeleteRequested, logoutRequested, sessionExpired]);
export const $renamedGroupId = createStore<string | null>(null)
  .on(renameGroupFx.done, (_, { params }) => params.groupId)
  .reset([groupEditOpened, groupRenameRequested, logoutRequested, sessionExpired]);
export const $isGroupCreating = createGroupFx.pending;
export const $isGroupRenaming = renameGroupFx.pending;
export const $isGroupDeleting = deleteGroupFx.pending;

export const $groupPermissionsSubmitError = createStore<string | null>(null)
  .on(updateGroupPermissionsFx.failData, (_, error) => errorMessage(error))
  .reset([groupPrivacyOpened, groupPermissionsUpdateRequested, logoutRequested, sessionExpired]);
export const $updatedPermissionsGroupId = createStore<string | null>(null)
  .on(updateGroupPermissionsFx.done, (_, { params }) => params.groupId)
  .reset([groupPrivacyOpened, groupPermissionsUpdateRequested, logoutRequested, sessionExpired]);
export const $isGroupPermissionsUpdating = updateGroupPermissionsFx.pending;

export const $memberActionError = createStore<string | null>(null)
  .on([addMemberFx.failData, removeMemberFx.failData], (_, error) => errorMessage(error))
  .reset([groupMembersOpened, groupMemberAddRequested, groupMemberRemoveRequested, logoutRequested, sessionExpired]);
export const $pendingMemberActions = createStore<string[]>([])
  .on([addMemberFx, removeMemberFx], (keys, action) => [...keys, memberActionKey(action)])
  .on([addMemberFx.finally, removeMemberFx.finally], (keys, { params }) => keys.filter((key) => key !== memberActionKey(params)))
  .reset([logoutRequested, sessionExpired]);

sample({ clock: groupsOpened, filter: getGroupsFx.pending.map((pending) => !pending), target: getGroupsFx });
sample({ clock: groupEditOpened, target: getGroupFx });
sample({ clock: groupPrivacyOpened, target: getGroupFx });
sample({ clock: groupMembersOpened, target: [getGroupFx, getMembersFx, getCurrentFriendsFx] });
sample({ clock: groupCreateRequested, source: createGroupFx.pending, filter: (pending) => !pending, fn: (_, input) => input, target: createGroupFx });
sample({ clock: groupRenameRequested, source: renameGroupFx.pending, filter: (pending) => !pending, fn: (_, action) => action, target: renameGroupFx });
sample({ clock: groupPermissionsUpdateRequested, source: updateGroupPermissionsFx.pending, filter: (pending) => !pending, fn: (_, action) => action, target: updateGroupPermissionsFx });
sample({ clock: groupDeleteRequested, source: deleteGroupFx.pending, filter: (pending) => !pending, fn: (_, action) => action, target: deleteGroupFx });
sample({ clock: groupMemberAddRequested, source: $pendingMemberActions, filter: (keys, action) => !keys.includes(memberActionKey(action)), fn: (_, action) => action, target: addMemberFx });
sample({ clock: groupMemberRemoveRequested, source: $pendingMemberActions, filter: (keys, action) => !keys.includes(memberActionKey(action)), fn: (_, action) => action, target: removeMemberFx });
