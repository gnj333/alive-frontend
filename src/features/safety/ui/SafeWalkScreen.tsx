import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useUnit } from 'effector-react';
import { $currentUser } from '@/features/auth/model';
import { $safeWalk, safeWalkOpened, safeWalkStartRequested } from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';

export function SafeWalkScreen() {
  const [user, state, load, start] = useUnit([$currentUser, $safeWalk, safeWalkOpened, safeWalkStartRequested]);
  const [selected, setSelected] = useState<string[]>([]);
  const { colors } = useTheme();
  const router = useRouter();
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const active = state.items.find((item) => item.owner.id === user?.id && !item.finishedAt);
  return <Screen scroll><View className="w-full max-w-3xl self-center gap-5 pb-8">
    <Button title="← Профиль" variant="secondary" onPress={() => router.canGoBack() ? router.back() : router.replace('/profile')} />
    <Text className="text-3xl font-black" style={{ color: colors.textPrimary }}>Safe Walk</Text>
    <Text style={{ color: colors.textSecondary }}>Выберите близких, которые будут знать, что вы в пути. Геолокация обновляется, пока приложение открыто.</Text>
    {state.loading && !state.items.length ? <LoadingState message="Загружаем прогулки..." /> : null}
    {state.error ? <ErrorState message={state.error} onRetry={load} /> : null}
    {!state.loading && !state.error && active ? <Card><Text className="text-lg font-bold" style={{ color: colors.textPrimary }}>Вы сейчас в пути</Text>
      <Button title="Открыть прогулку" onPress={() => router.push(`/safe-walk/${active.id}`)} /></Card> : null}
    {!state.loading && !state.error && !active ? <Card><View className="gap-4">
      <Text className="text-xl font-bold" style={{ color: colors.textPrimary }}>Я иду домой</Text>
      {!state.sharing ? <View className="gap-3"><Text style={{ color: colors.textSecondary }}>Сначала включите передачу геолокации.</Text>
        <Button title="Настроить геолокацию" variant="secondary" onPress={() => router.push('/settings')} /></View>
        : state.friends.length === 0 ? <EmptyState title="Некого пригласить" description="Добавьте друга в группу и разрешите ему видеть ваше местоположение в настройках приватности группы." />
          : <><Text style={{ color: colors.textSecondary }}>Кто будет следить за прогулкой:</Text>
            {state.friends.map((friend) => <Pressable key={friend.id} accessibilityRole="checkbox" accessibilityState={{ checked: selected.includes(friend.id) }}
              onPress={() => setSelected((ids) => ids.includes(friend.id) ? ids.filter((id) => id !== friend.id) : [...ids, friend.id])}
              className="min-h-13 flex-row items-center rounded-xl px-4 py-3" style={{ backgroundColor: colors.surfaceSecondary }}>
              <Text className="flex-1 text-base" style={{ color: colors.textPrimary }}>{friend.displayName || friend.login}</Text>
              <Text style={{ color: colors.accent }}>{selected.includes(friend.id) ? '✓ Выбран' : 'Выбрать'}</Text>
            </Pressable>)}
            <Button title="Я иду домой" disabled={selected.length === 0 || selected.length > 20 || state.busy} loading={state.busy}
              onPress={() => start(selected)} /></>}
      {state.actionError ? <Text style={{ color: colors.danger }}>{state.actionError}</Text> : null}
    </View></Card> : null}
    <Text className="text-xl font-bold" style={{ color: colors.textPrimary }}>Прогулки близких</Text>
    {!state.loading && state.items.filter((item) => item.owner.id !== user?.id).length === 0 ? <EmptyState title="Пока нет прогулок" description="Когда друг выберет вас наблюдателем, его прогулка появится здесь." /> : null}
    {state.items.filter((item) => item.owner.id !== user?.id).map((item) => <Card key={item.id}>
      <Text className="text-lg font-semibold" style={{ color: colors.textPrimary }}>{item.owner.displayName || item.owner.login}</Text>
      <Text style={{ color: colors.textSecondary }}>{item.finishedAt ? 'Пришёл(а)' : 'Сейчас в пути'} · {new Date(item.startedAt).toLocaleString()}</Text>
      <Button title="Открыть прогулку" variant="secondary" onPress={() => router.push(`/safe-walk/${item.id}`)} />
    </Card>)}
  </View></Screen>;
}
