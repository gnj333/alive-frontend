import { useEffect } from 'react';
import { useUnit } from 'effector-react';
import { io } from 'socket.io-client';
import { z } from 'zod';

import { $currentUser } from '@/features/auth/model';
import { getMe } from '@/features/auth/api';
import { remoteCommentsChanged, statusCommentCountChanged } from '@/features/comments/model';
import { getStatusComments } from '@/features/comments/api';
import { feedRemoteChanged, feedStatusDeleted } from '@/features/feed/model';
import { locationOpened, locationRemoteChanged } from '@/features/location/model';
import { getStatusReactions } from '@/features/reactions/api';
import { statusReactionChanged } from '@/features/reactions/model';
import { $selectedStatus, statusChangedRemotely, statusDeletedRemotely } from '@/features/statuses/model';
import { safeWalkOpened, safeWalkRemoteChanged } from '@/features/safety/model';
import { sosOpened, sosRemoteChanged } from '@/features/safety/sosModel';
import { getAccessToken } from '@/shared/api/session';
import { env } from '@/shared/config/env';

const notificationSchema = z.object({ statusId: z.uuid() });
const locationNotificationSchema = z.object({ userId: z.uuid() });
const walkNotificationSchema = z.object({ sessionId: z.uuid() });
const sosNotificationSchema = z.object({ eventId: z.uuid() });

export function RealtimeConnection() {
  const user = useUnit($currentUser);
  useEffect(() => {
    if (!user || !getAccessToken()) return;
    let active = true;
    const socket = io(env.EXPO_PUBLIC_API_URL, {
      autoConnect: false,
      auth: (callback) => callback({ token: getAccessToken() }),
    });
    const readId = (payload: unknown) => notificationSchema.safeParse(payload).data?.statusId;
    const refresh = () => { feedRemoteChanged(); locationOpened(); safeWalkOpened(); sosOpened(); };
    const changedStatus = (payload: unknown) => {
      const id = readId(payload);
      if (id) {
        feedRemoteChanged();
        locationOpened();
        if ($selectedStatus.getState()?.id === id) statusChangedRemotely(id);
      }
    };
    const deletedStatus = (payload: unknown) => {
      const id = readId(payload);
      if (id) {
        feedStatusDeleted(id);
        locationOpened();
        statusDeletedRemotely(id);
      }
    };
    const changedReaction = (payload: unknown) => {
      const id = readId(payload);
      if (!id) return;
      void getStatusReactions(id).then((result) => {
        if (active) statusReactionChanged({ statusId: id, reactionCount: result.reactionCount, viewerReaction: result.viewerReaction });
      }).catch(() => undefined);
    };
    const changedComment = (payload: unknown) => {
      const id = readId(payload);
      if (!id) return;
      remoteCommentsChanged(id);
      void getStatusComments(id).then((result) => {
        if (active) statusCommentCountChanged({ statusId: id, commentCount: result.commentCount });
      }).catch(() => undefined);
    };
    const changedLocation = (payload: unknown) => {
      if (locationNotificationSchema.safeParse(payload).success) locationRemoteChanged();
    };
    const changedWalk = (payload: unknown) => {
      const id = walkNotificationSchema.safeParse(payload).data?.sessionId;
      if (id) safeWalkRemoteChanged(id);
    };
    const changedSos = (payload: unknown) => {
      const id = sosNotificationSchema.safeParse(payload).data?.eventId;
      if (id) sosRemoteChanged(id);
    };
    socket.on('connect', refresh);
    const reconnectWithFreshToken = () => {
      void getMe().then(() => { if (active) socket.connect(); }).catch(() => undefined);
    };
    socket.on('connect_error', (error) => { if (error.message === 'UNAUTHORIZED') reconnectWithFreshToken(); });
    socket.on('disconnect', (reason) => { if (reason === 'io server disconnect') reconnectWithFreshToken(); });
    socket.on('status:new', changedStatus);
    socket.on('status:updated', changedStatus);
    socket.on('status:deleted', deletedStatus);
    socket.on('reaction:changed', changedReaction);
    socket.on('comment:new', changedComment);
    socket.on('comment:deleted', changedComment);
    socket.on('location:updated', changedLocation);
    socket.on('safe-walk:changed', changedWalk);
    socket.on('sos:changed', changedSos);
    socket.connect();
    return () => { active = false; socket.removeAllListeners(); socket.disconnect(); };
  }, [user?.id]);
  return null;
}
