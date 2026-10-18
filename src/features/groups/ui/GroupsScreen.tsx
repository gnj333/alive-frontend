import { useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { View } from 'react-native';
import { useUnit } from 'effector-react';

import { $groups, $groupsError, $isGroupsLoading, groupsOpened } from '../model';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { GroupCard } from './GroupCard';
import { GroupScreenHeader } from './GroupScreenHeader';

export function GroupsScreen() {
  const [groups, error, loading, load] = useUnit([$groups, $groupsError, $isGroupsLoading, groupsOpened]);
  const router = useRouter();
  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-7 pb-5">
        <GroupScreenHeader title="Мои группы" subtitle="Собирайте близких и друзей в удобные списки." fallback="/profile" />
        <Button title="Создать группу" onPress={() => router.push('/groups/create')} />
        {loading ? <LoadingState message="Загружаем группы..." /> : null}
        {error && !loading ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && groups.length === 0 ? (
          <EmptyState title="Групп пока нет" description="Создайте первую группу и добавьте в неё друзей." />
        ) : null}
        {!loading && !error ? groups.map((group) => (
          <GroupCard
            key={group.id}
            group={group}
            onOpenFamily={() => router.push('/family')}
            onOpenMembers={() => router.push(`/groups/${group.id}/members`)}
            onOpenPrivacy={() => router.push(`/groups/${group.id}/privacy`)}
            onEdit={() => router.push(`/groups/${group.id}/edit`)}
          />
        )) : null}
      </View>
    </Screen>
  );
}
