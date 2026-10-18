import { useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';
import { $currentUser } from '@/features/auth/model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { $sos, sosDetailClosed, sosDetailOpened } from '../sosModel';
import { SosMapCanvas } from './SosMapCanvas';

export function SosMapScreen({ id }: { id: string }) {
  const [user, state, open, close] = useUnit([$currentUser, $sos, sosDetailOpened, sosDetailClosed]);
  const { colors } = useTheme();
  const router = useRouter();
  useFocusEffect(useCallback(() => { if (id) open(id); return () => close(); }, [id, open, close]));
  const event = state.userId === user?.id && state.selected?.id === id ? state.selected : null;
  return <Screen><View className="flex-1 gap-3">
    <Button title="← К событию SOS" variant="secondary" onPress={() => router.canGoBack() ? router.back() : router.replace(`/sos/${id}`)} />
    <Text className="text-xl font-bold" style={{ color: colors.textPrimary }}>Точка на момент SOS</Text>
    {state.detailLoading && !event ? <LoadingState message="Загружаем точку…" /> : null}
    {state.detailError ? <ErrorState message={state.detailError} onRetry={() => open(id)} /> : null}
    {event && !event.location ? <Text style={{ color: colors.textSecondary }}>Геолокация не была опубликована.</Text> : null}
    {event?.location ? <><Text style={{ color: colors.textSecondary }}>Обновлена {new Date(event.location.updatedAt).toLocaleString()} · Это сохранённая точка, не текущее положение.</Text>
      <View className="flex-1 overflow-hidden rounded-2xl"><SosMapCanvas latitude={event.location.latitude} longitude={event.location.longitude} name={event.owner.displayName || event.owner.login} /></View></> : null}
  </View></Screen>;
}
