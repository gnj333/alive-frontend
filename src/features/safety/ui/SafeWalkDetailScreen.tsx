import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';
import { $currentUser } from '@/features/auth/model';
import { $safeWalk, safeWalkDetailClosed, safeWalkDetailOpened, safeWalkFinishRequested } from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';

export function SafeWalkDetailScreen({ id }: { id: string }) {
  const [user, state, open, close, finish] = useUnit([$currentUser, $safeWalk, safeWalkDetailOpened, safeWalkDetailClosed, safeWalkFinishRequested]);
  const [confirm, setConfirm] = useState(false);
  const { colors } = useTheme();
  const router = useRouter();
  useFocusEffect(useCallback(() => { if (id) open(id); return () => close(); }, [id, open, close]));
  const walk = state.selected?.id === id && state.userId === user?.id ? state.selected : null;
  return <Screen scroll><View className="w-full max-w-3xl self-center gap-5 pb-8">
    <Button title="← Safe Walk" variant="secondary" onPress={() => router.canGoBack() ? router.back() : router.replace('/safe-walk')} />
    <Text className="text-3xl font-black" style={{ color: colors.textPrimary }}>Прогулка</Text>
    {state.detailLoading && !walk ? <LoadingState message="Загружаем прогулку..." /> : null}
    {state.detailError ? <ErrorState message={state.detailError} onRetry={() => open(id)} /> : null}
    {walk ? <Card><View className="gap-4">
      <Text className="text-xl font-bold" style={{ color: colors.textPrimary }}>{walk.owner.displayName || walk.owner.login}</Text>
      <Text style={{ color: colors.textSecondary }}>{walk.finishedAt ? `Пришёл(а) · ${new Date(walk.finishedAt).toLocaleString()}` : 'Сейчас в пути'}</Text>
      <Text style={{ color: colors.textSecondary }}>Начало: {new Date(walk.startedAt).toLocaleString()}</Text>
      {walk.owner.id === user?.id ? <Text style={{ color: colors.textSecondary }}>Наблюдателей: {walk.observerIds.length}</Text> : null}
      {walk.location ? <><Text style={{ color: colors.textPrimary }}>📍 Последняя точка · {new Date(walk.location.updatedAt).toLocaleString()}</Text>
        <Button title="Открыть на карте" onPress={() => router.push({ pathname: '/map', params: { userId: walk.owner.id } })} /></>
        : <Text style={{ color: colors.textSecondary }}>Местоположение недоступно: передача выключена или доступ отозван.</Text>}
      {!walk.finishedAt && walk.owner.id === user?.id ? confirm ? <View className="gap-2">
        <Text style={{ color: colors.textSecondary }}>Отметить, что вы пришли? Наблюдатели получат уведомление.</Text>
        <Button title="Да, я пришёл" loading={state.busy} disabled={state.busy} onPress={() => { finish(id); setConfirm(false); }} />
        <Button title="Продолжить прогулку" variant="secondary" onPress={() => setConfirm(false)} />
      </View> : <Button title="Я пришёл" onPress={() => setConfirm(true)} /> : null}
      {state.actionError ? <Text style={{ color: colors.danger }}>{state.actionError}</Text> : null}
      <Button title="Обновить местоположение" variant="secondary" onPress={() => open(id)} />
    </View></Card> : null}
  </View></Screen>;
}
