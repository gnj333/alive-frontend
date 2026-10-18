import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import {
  $availableFriends,
  $availableFriendsError,
  $groupDetailsError,
  $groupMembers,
  $groupMembersError,
  $isAvailableFriendsLoading,
  $isGroupLoading,
  $isGroupMembersLoading,
  $memberActionError,
  $pendingMemberActions,
  $selectedGroup,
  groupMemberAddRequested,
  groupMemberRemoveRequested,
  groupMembersOpened,
} from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { GroupMemberRow } from './GroupMemberRow';
import { GroupScreenHeader } from './GroupScreenHeader';

type GroupMembersScreenProps = { groupId: string };

export function GroupMembersScreen({ groupId }: GroupMembersScreenProps) {
  const [
    group, members, friends, groupLoading, membersLoading, friendsLoading, groupError, membersError,
    friendsError, actionError, pendingActions, load, add, remove,
  ] = useUnit([
    $selectedGroup, $groupMembers, $availableFriends, $isGroupLoading, $isGroupMembersLoading,
    $isAvailableFriendsLoading, $groupDetailsError, $groupMembersError, $availableFriendsError,
    $memberActionError, $pendingMemberActions, groupMembersOpened, groupMemberAddRequested, groupMemberRemoveRequested,
  ]);
  const router = useRouter();
  const { colors } = useTheme();
  useEffect(() => { load(groupId); }, [groupId, load]);

  const memberIds = new Set(members.map((member) => member.user.id));
  const availableFriends = friends.filter((friend) => !memberIds.has(friend.id));
  const retry = () => load(groupId);

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-7 pb-5">
        <GroupScreenHeader title={group?.name ?? 'Участники'} subtitle={group ? `${group.memberCount} в группе` : undefined} backTo="/groups" />
        {groupLoading ? <LoadingState message="Загружаем группу..." /> : null}
        {groupError && !groupLoading ? <ErrorState message={groupError} onRetry={retry} /> : null}
        {group && !groupLoading ? (
          <View className="gap-8">
            {actionError ? <Text className="text-center" style={{ color: colors.danger }}>{actionError}</Text> : null}
            <View className="gap-2">
              <Text className="text-xl font-semibold" style={{ color: colors.textPrimary }}>Участники</Text>
              {membersLoading ? <LoadingState message="Загружаем участников..." /> : null}
              {membersError && !membersLoading ? <ErrorState message={membersError} onRetry={retry} /> : null}
              {!membersLoading && !membersError && members.length === 0 ? (
                <EmptyState title="Группа пока пуста" description="Добавьте друзей из списка ниже." />
              ) : null}
              {!membersLoading && !membersError ? members.map((member) => {
                const actionKey = `${groupId}:${member.user.id}`;
                return (
                  <GroupMemberRow
                    key={member.id}
                    user={member.user}
                    actionTitle="Убрать из группы"
                    actionVariant="secondary"
                    pending={pendingActions.includes(actionKey)}
                    onOpen={() => router.push(`/user/${member.user.id}`)}
                    onAction={() => remove({ groupId, userId: member.user.id })}
                  />
                );
              }) : null}
            </View>
            <View className="gap-2">
              <Text className="text-xl font-semibold" style={{ color: colors.textPrimary }}>Доступные друзья</Text>
              {friendsLoading ? <LoadingState message="Обновляем список друзей..." /> : null}
              {friendsError && !friendsLoading ? <ErrorState message={friendsError} onRetry={retry} /> : null}
              {!friendsLoading && !friendsError && availableFriends.length === 0 ? (
                <EmptyState title="Некого добавить" description="Все друзья уже в группе или список друзей пока пуст." />
              ) : null}
              {!friendsLoading && !friendsError ? availableFriends.map((friend) => {
                const actionKey = `${groupId}:${friend.id}`;
                return (
                  <GroupMemberRow
                    key={friend.id}
                    user={friend}
                    actionTitle="Добавить в группу"
                    pending={pendingActions.includes(actionKey)}
                    onOpen={() => router.push(`/user/${friend.id}`)}
                    onAction={() => add({ groupId, userId: friend.id })}
                  />
                );
              }) : null}
            </View>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
