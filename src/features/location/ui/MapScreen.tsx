import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $currentUser } from '@/features/auth/model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { radius, typography } from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { $locationState, locationOpened } from '../model';
import { MapCanvas } from './MapCanvas';
import { MapPersonCard } from './MapPersonCard';

export function MapScreen() {
  const [user, state, refresh] = useUnit([$currentUser, $locationState, locationOpened]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [, setClock] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setClock((value) => value + 1), 60000);
    return () => clearInterval(timer);
  }, []);
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  useEffect(() => { setSelectedId(userId ?? null); }, [userId]);
  const router = useRouter();
  const { colors } = useTheme();
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  const items = state.userId === user?.id ? state.mapItems : [];
  const selected = items.find((item) => item.userId === (selectedId ?? userId));

  return <Screen>
    <View className="mb-4 flex-row items-center justify-between gap-3">
      <View className="flex-1"><Text style={{ color: colors.textPrimary, ...typography.title }}>Карта близких</Text>
        <Text style={{ color: colors.textSecondary }}>Только доступные вам местоположения</Text></View>
      <Button title="Обновить" variant="secondary" onPress={refresh} disabled={state.loading} />
    </View>
    {state.loading && !state.loaded ? <LoadingState message="Загружаем местоположения…" /> : null}
    {state.error ? <ErrorState message={state.error} onRetry={refresh} /> : null}
    {state.loaded && !state.error && items.length === 0 ? <View className="flex-1 justify-center">
      <EmptyState title="Пока никого не видно" description="Включите передачу в настройках или попросите близких поделиться местоположением с вами." />
      <Button title="Настроить геолокацию" variant="secondary" onPress={() => router.push('/settings')} />
    </View> : null}
    {items.length > 0 && !state.error ? <View className="flex-1 overflow-hidden" style={{ borderRadius: radius.lg, backgroundColor: colors.surfaceSecondary }}>
      <MapCanvas items={items} ownId={user?.id ?? ''} selectedId={selected?.userId ?? null} onSelect={setSelectedId} />
    </View> : null}
    {selected && !state.error ? <View className="mt-3"><MapPersonCard item={selected} isOwn={selected.userId === user?.id}
      onProfile={() => router.push(selected.userId === user?.id ? '/profile' : `/user/${selected.userId}`)} /></View> : null}
  </Screen>;
}
