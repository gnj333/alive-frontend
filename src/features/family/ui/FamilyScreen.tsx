import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $currentUser } from '@/features/auth/model';
import { $family, familyOpened } from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { GroupScreenHeader } from '@/features/groups/ui/GroupScreenHeader';
import { FamilyPersonCard } from './FamilyPersonCard';

export function FamilyScreen() {
  const [user, state, load] = useUnit([$currentUser, $family, familyOpened]);
  const [now, setNow] = useState(Date.now());
  const { colors } = useTheme();
  const router = useRouter();
  useFocusEffect(useCallback(() => {
    load();
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, [load]));

  const current = state.viewerId === user?.id;
  return <Screen scroll>
    <View className="w-full max-w-3xl self-center gap-5 pb-6">
      <GroupScreenHeader title="Семья" subtitle="Последнее доступное состояние ваших близких" fallback="/profile" />
      <Button title="Обновить" variant="secondary" disabled={state.loading} onPress={load} />
      {!current || state.loading ? <LoadingState message="Загружаем близких..." /> : null}
      {current && !state.loading && state.error ? <ErrorState message={state.error} onRetry={load} /> : null}
      {current && !state.loading && !state.error && state.groups.length === 0 ? <View className="gap-3">
        <EmptyState title="Семьи пока нет" description="Создайте группу «Семья» и добавьте в неё друзей, чтобы видеть их состояние здесь." />
        <Button title="Создать группу" onPress={() => router.push('/groups/create')} />
      </View> : null}
      {current && !state.loading && !state.error ? <>
        {state.locationError ? <Text style={{ color: colors.danger }}>Не удалось проверить доступность местоположений. Попробуйте обновить экран.</Text> : null}
        {state.groups.map(({ group, people, error }) => <View key={group.id} className="gap-3">
           <Text className="text-2xl font-semibold" style={{ color: colors.textPrimary }}>{group.name}</Text>
          {error ? <ErrorState message="Не удалось загрузить участников группы" onRetry={load} />
            : people.length === 0 ? <EmptyState title="Пока никого нет" description="Добавьте друзей в группу «Семья»." />
              : people.map((person) => <FamilyPersonCard key={person.member.user.id} person={person} now={now} />)}
        </View>)}
      </> : null}
    </View>
  </Screen>;
}
