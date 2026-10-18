import { createEffect, createEvent, createStore, sample } from 'effector';

import { logoutRequested, sessionExpired } from '@/features/auth/model';
import { relationshipChanged } from '@/features/friends/model';
import { ApiError } from '@/shared/api/ApiError';
import {
  getMyProfile,
  getUserProfile,
  updateMyProfile,
  uploadMyAvatar,
  type AvatarUpload,
  type UpdateProfileInput,
  type MyProfile,
  type ViewedUserProfile,
} from './api';

export const myProfileOpened = createEvent();
export const userProfileOpened = createEvent<string>();
export const profileUpdateRequested = createEvent<UpdateProfileInput>();
export const avatarUploadRequested = createEvent<AvatarUpload>();

const getMyProfileFx = createEffect(getMyProfile);
const getUserProfileFx = createEffect(getUserProfile);
const updateMyProfileFx = createEffect(updateMyProfile);
const uploadMyAvatarFx = createEffect(uploadMyAvatar);
const errorMessage = (error: Error) =>
  error instanceof ApiError ? error.message : 'Произошла непредвиденная ошибка';

export const $myProfile = createStore<MyProfile | null>(null)
  .on([getMyProfileFx.doneData, updateMyProfileFx.doneData, uploadMyAvatarFx.doneData], (_, profile) => profile)
  .reset([logoutRequested, sessionExpired]);
export const $viewedProfile = createStore<ViewedUserProfile | null>(null)
  .on(getUserProfileFx.doneData, (_, profile) => profile)
  .reset([userProfileOpened, logoutRequested, sessionExpired]);
export const $profileError = createStore<string | null>(null)
  .on(getMyProfileFx.failData, (_, error) => errorMessage(error))
  .reset([myProfileOpened, getMyProfileFx.done, logoutRequested, sessionExpired]);
export const $viewedProfileError = createStore<string | null>(null)
  .on(getUserProfileFx.failData, (_, error) => errorMessage(error))
  .reset([userProfileOpened, getUserProfileFx.done, logoutRequested, sessionExpired]);
export const $profileSubmitError = createStore<string | null>(null)
  .on([updateMyProfileFx.failData, uploadMyAvatarFx.failData], (_, error) => errorMessage(error))
  .reset([profileUpdateRequested, avatarUploadRequested, logoutRequested, sessionExpired]);
export const $profileSaved = createStore(false)
  .on(updateMyProfileFx.done, () => true)
  .reset([myProfileOpened, profileUpdateRequested, logoutRequested, sessionExpired]);

export const $isProfileLoading = getMyProfileFx.pending;
export const $isViewedProfileLoading = getUserProfileFx.pending;
export const $isProfileSubmitting = updateMyProfileFx.pending;
export const $isAvatarUploading = uploadMyAvatarFx.pending;

sample({ clock: myProfileOpened, filter: getMyProfileFx.pending.map((pending) => !pending), target: getMyProfileFx });
sample({ clock: userProfileOpened, target: getUserProfileFx });
sample({
  clock: relationshipChanged,
  source: $viewedProfile,
  filter: (profile, change) => profile?.id === change.userId,
  fn: (profile) => profile?.id ?? '',
  target: getUserProfileFx,
});
sample({ clock: profileUpdateRequested, target: updateMyProfileFx });
sample({ clock: avatarUploadRequested, target: uploadMyAvatarFx });
