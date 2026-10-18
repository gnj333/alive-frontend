import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { useUnit } from 'effector-react';
import { z } from 'zod';

import { $currentUser } from '@/features/auth/model';
import { clearLastPushResponse, getLastPushResponse, subscribeToPushResponses } from './notificationDevice';
import { pushRegistrationRequested } from './model';

const payloadSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('friend-request'), recipientId: z.string(), requestId: z.string() }),
  z.object({ kind: z.literal('request-accepted'), recipientId: z.string(), actorId: z.string() }),
  z.object({ kind: z.literal('reaction'), recipientId: z.string(), statusId: z.string().uuid() }),
  z.object({ kind: z.literal('comment'), recipientId: z.string(), statusId: z.string().uuid() }),
  z.object({ kind: z.enum(['safe-walk-started', 'safe-walk-finished']), recipientId: z.string(), sessionId: z.string().uuid() }),
  z.object({ kind: z.literal('sos'), recipientId: z.string(), eventId: z.string().uuid() }),
]);

export function NotificationConnection() {
  const user = useUnit($currentUser);
  const register = useUnit(pushRegistrationRequested);
  const router = useRouter();
  const handled = useRef<unknown>(null);

  useEffect(() => {
    if (user) register();
  }, [user?.id, register]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    function open(data: unknown) {
      if (!active || data === handled.current) return;
      const result = payloadSchema.safeParse(data);
      if (!result.success || result.data.recipientId !== user?.id) return;
      handled.current = data;
      void clearLastPushResponse().catch(() => {});
      switch (result.data.kind) {
        case 'friend-request': router.push('/friend-requests/incoming'); break;
        case 'request-accepted': router.push('/friends'); break;
        case 'reaction':
        case 'comment': router.push(`/statuses/${result.data.statusId}`); break;
        case 'safe-walk-started':
        case 'safe-walk-finished': router.push(`/safe-walk/${result.data.sessionId}`); break;
        case 'sos': router.push(`/sos/${result.data.eventId}`); break;
      }
    }
    const unsubscribe = subscribeToPushResponses(open);
    void getLastPushResponse().then(open).catch(() => {});
    return () => { active = false; unsubscribe(); };
  }, [user?.id, router]);

  return null;
}
