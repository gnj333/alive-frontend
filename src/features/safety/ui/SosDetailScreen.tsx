import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';
import { $currentUser } from '@/features/auth/model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { $sos, sosCloseRequested, sosDetailClosed, sosDetailOpened } from '../sosModel';

export function SosDetailScreen({ id }: { id: string }) {
  const [user, state, open, close, finish] = useUnit([$currentUser, $sos, sosDetailOpened, sosDetailClosed, sosCloseRequested]);
  const [confirmation, setConfirmation] = useState<'resolved' | 'cancelled' | null>(null);
  const { colors } = useTheme();
  const router = useRouter();
  useFocusEffect(useCallback(() => { if (id) open(id); return () => close(); }, [id, open, close]));
  const event = state.userId === user?.id && state.selected?.id === id ? state.selected : null;
  return <Screen scroll><View className="w-full max-w-3xl self-center gap-5 pb-8">
    <Button title="← События SOS" variant="secondary" onPress={() => router.canGoBack() ? router.back() : router.replace('/sos')} />
    <Text className="text-3xl font-black" style={{ color: colors.danger }}>SOS</Text>
    {state.detailLoading && !event ? <LoadingState message="Загружаем SOS…" /> : null}
    {state.detailError ? <ErrorState message={state.detailError} onRetry={() => open(id)} /> : null}
    {event ? <Card><View className="gap-4">
      <Text className="text-xl font-bold" style={{ color: colors.textPrimary }}>{event.owner.displayName || event.owner.login}</Text>
      <Text style={{ color: event.state === 'active' ? colors.danger : colors.textSecondary }}>
        {event.state === 'active' ? 'Нужна помощь' : event.state === 'resolved' ? 'Завершён' : 'Отменён'} · {new Date(event.createdAt).toLocaleString()}
      </Text>
      {event.closedAt ? <Text style={{ color: colors.textSecondary }}>Закрыт: {new Date(event.closedAt).toLocaleString()}</Text> : null}
      {event.location ? <><Text style={{ color: colors.textPrimary }}>📍 Последняя точка на момент отправки: {new Date(event.location.updatedAt).toLocaleString()}</Text>
        <Button title="Открыть точку на карте" onPress={() => router.push(`/sos/${id}/map`)} /></>
        : <Text style={{ color: colors.textSecondary }}>На момент отправки опубликованной геолокации не было.</Text>}
      {event.owner.id === user?.id ? <Text style={{ color: colors.textSecondary }}>Уведомлено близких: {event.recipientCount}</Text> : null}
      {event.owner.id === user?.id && event.state === 'active' ? confirmation ? <View className="gap-2">
        <Text style={{ color: colors.textSecondary }}>{confirmation === 'resolved' ? 'Подтвердить завершение SOS?' : 'Отменить SOS?'} Получатели увидят изменение.</Text>
        <Button title={confirmation === 'resolved' ? 'Да, помощь получена' : 'Да, отменить SOS'} variant={confirmation === 'cancelled' ? 'danger' : 'primary'}
          loading={state.busy} disabled={state.busy} onPress={() => { finish({ id, state: confirmation }); setConfirmation(null); }} />
        <Button title="Вернуться" variant="secondary" onPress={() => setConfirmation(null)} />
      </View> : <View className="gap-2"><Button title="Помощь получена" onPress={() => setConfirmation('resolved')} />
        <Button title="Отменить SOS" variant="secondary" onPress={() => setConfirmation('cancelled')} /></View> : null}
      {state.actionError ? <Text style={{ color: colors.danger }}>{state.actionError}</Text> : null}
      <Button title="Обновить событие" variant="secondary" onPress={() => open(id)} />
    </View></Card> : null}
  </View></Screen>;
}
