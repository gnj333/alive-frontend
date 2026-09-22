import { View } from 'react-native';
import { useUnit } from 'effector-react';

import type { SocialUser } from '../api';
import {
  $pendingActions,
  acceptFriendRequestRequested,
  blockUserRequested,
  cancelFriendRequestRequested,
  pendingActionKey,
  rejectFriendRequestRequested,
  removeFriendRequested,
  sendFriendRequestRequested,
} from '../model';
import { Button } from '@/shared/ui/Button';

type RelationshipActionsProps = {
  userId: string;
  relationship: SocialUser['relationship'];
  showBlock?: boolean;
};

export function RelationshipActions({ userId, relationship, showBlock = false }: RelationshipActionsProps) {
  const [pending, send, cancel, accept, reject, remove, block] = useUnit([
    $pendingActions,
    sendFriendRequestRequested,
    cancelFriendRequestRequested,
    acceptFriendRequestRequested,
    rejectFriendRequestRequested,
    removeFriendRequested,
    blockUserRequested,
  ]);
  const requestId = relationship.requestId;
  const isSending = pending.includes(pendingActionKey.send(userId));
  const isRemoving = pending.includes(pendingActionKey.remove(userId));
  const isBlocking = pending.includes(pendingActionKey.block(userId));
  const isCanceling = requestId ? pending.includes(pendingActionKey.cancel(requestId)) : false;
  const isAccepting = requestId ? pending.includes(pendingActionKey.accept(requestId)) : false;
  const isRejecting = requestId ? pending.includes(pendingActionKey.reject(requestId)) : false;
  const isRelationshipPending = isSending || isRemoving || isCanceling || isAccepting || isRejecting;

  return (
    <View className="gap-2">
      {relationship.status === 'none' ? (
        <Button title="Добавить в друзья" disabled={isBlocking} loading={isSending} onPress={() => send({ userId })} />
      ) : null}
      {relationship.status === 'outgoing_request' ? (
        <Button
          title="Отменить заявку"
          variant="secondary"
          disabled={!requestId || isBlocking}
          loading={isCanceling}
          onPress={() => requestId ? cancel({ requestId, userId }) : undefined}
        />
      ) : null}
      {relationship.status === 'incoming_request' ? (
        <View className="gap-2">
          <Button
            title="Принять"
            disabled={!requestId || isRejecting || isBlocking}
            loading={isAccepting}
            onPress={() => requestId ? accept({ requestId, userId }) : undefined}
          />
          <Button
            title="Отклонить"
            variant="secondary"
            disabled={!requestId || isAccepting || isBlocking}
            loading={isRejecting}
            onPress={() => requestId ? reject({ requestId, userId }) : undefined}
          />
        </View>
      ) : null}
      {relationship.status === 'friend' ? (
        <Button title="Удалить из друзей" variant="secondary" disabled={isBlocking} loading={isRemoving} onPress={() => remove({ userId })} />
      ) : null}
      {showBlock ? (
        <Button title="Заблокировать" variant="danger" disabled={isRelationshipPending} loading={isBlocking} onPress={() => block({ userId })} />
      ) : null}
    </View>
  );
}
