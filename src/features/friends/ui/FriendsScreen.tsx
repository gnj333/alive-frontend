import { useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import {
  $blockedUsers,
  $blockedUsersError,
  $friends,
  $friendsError,
  $isBlockedUsersLoading,
  $isFriendsLoading,
  $pendingActions,
  $socialActionError,
  blockedUsersOpened,
  friendsOpened,
  pendingActionKey,
  unblockUserRequested,
} from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { RelationshipActions } from './RelationshipActions';
import { SocialScreenHeader } from './SocialScreenHeader';
import { SocialUserRow } from './SocialUserRow';

export function FriendsScreen() {
  const [friends, blocked, friendsLoading, blockedLoading, friendsError, blockedError, actionError, pending, loadFriends, loadBlocked, unblock] = useUnit([
    $friends,
    $blockedUsers,
    $isFriendsLoading,
    $isBlockedUsersLoading,
    $friendsError,
    $blockedUsersError,
    $socialActionError,
    $pendingActions,
    friendsOpened,
    blockedUsersOpened,
    unblockUserRequested,
  ]);
  const router = useRouter();
  const { colors } = useTheme();
  useFocusEffect(useCallback(() => { loadFriends(); loadBlocked(); }, [loadBlocked, loadFriends]));

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-8">
        <SocialScreenHeader title="Друзья" subtitle="Те, с кем вы на связи" fallback="/profile" />
        <View className="gap-3">
          <Button title="Найти людей" onPress={() => router.push('/user-search')} />
          <View className="flex-row gap-3">
            <View className="flex-1"><Button title="Входящие" variant="secondary" onPress={() => router.push('/friend-requests/incoming')} /></View>
            <View className="flex-1"><Button title="Исходящие" variant="secondary" onPress={() => router.push('/friend-requests/outgoing')} /></View>
          </View>
        </View>
        {actionError ? <Text className="text-center" style={{ color: colors.danger }}>{actionError}</Text> : null}
        <View className="gap-2">
          <Text className="text-xl font-semibold" style={{ color: colors.textPrimary }}>Мои друзья · {friends.length}</Text>
          {friendsLoading ? <LoadingState message="Загружаем друзей..." /> : null}
          {friendsError && !friendsLoading ? <ErrorState message={friendsError} onRetry={loadFriends} /> : null}
          {!friendsLoading && !friendsError && friends.length === 0 ? <EmptyState title="Здесь скоро будут свои" description="Найдите знакомых или проверьте входящие заявки." /> : null}
          {!friendsLoading && !friendsError ? friends.map((friend) => (
            <SocialUserRow key={friend.id} user={friend} onOpen={() => router.push(`/user/${friend.id}`)}>
              <RelationshipActions userId={friend.id} relationship={friend.relationship} />
            </SocialUserRow>
          )) : null}
        </View>
        <View className="gap-2 pb-5">
          <Text className="text-xl font-semibold" style={{ color: colors.textPrimary }}>Заблокированные</Text>
          {blockedLoading ? <LoadingState message="Загружаем блокировки..." /> : null}
          {blockedError && !blockedLoading ? <ErrorState message={blockedError} onRetry={loadBlocked} /> : null}
          {!blockedLoading && !blockedError && blocked.length === 0 ? (
            <Text className="py-3" style={{ color: colors.textSecondary }}>Здесь никого нет.</Text>
          ) : null}
          {!blockedLoading && !blockedError ? blocked.map((entry) => (
            <SocialUserRow key={entry.id} user={entry.user}>
              <Button
                title="Разблокировать"
                variant="secondary"
                loading={pending.includes(pendingActionKey.unblock(entry.user.id))}
                onPress={() => unblock({ userId: entry.user.id })}
              />
            </SocialUserRow>
          )) : null}
        </View>
      </View>
    </Screen>
  );
}
