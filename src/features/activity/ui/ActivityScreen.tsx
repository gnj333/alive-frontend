import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $activity, activityOpened } from '../model';
import { $currentUser } from '@/features/auth/model';
import { activityLabels } from '@/features/statuses/statusOptions';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { IconButton } from '@/shared/ui/IconButton';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';

function timeAgo(value: string, now: number): string {
  const minutes = Math.max(0, Math.floor((now - new Date(value).getTime()) / 60_000));
  if (minutes < 1) return 'сейчас';
  if (minutes < 60) return `${minutes} мин назад`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} ч назад`;
  return `${Math.floor(minutes / 1440)} д назад`;
}

export function ActivityScreen({ userId }: { userId?: string }) {
  const [user, state, load] = useUnit([$currentUser, $activity, activityOpened]);
  const { colors } = useTheme();
  const router = useRouter();
  const targetId = userId ?? user?.id;
  const own = targetId === user?.id;
  const [now, setNow] = useState(Date.now());
  useFocusEffect(useCallback(() => {
    if (targetId) load(targetId);
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, [load, targetId]));

  const current = state.userId === targetId && state.viewerId === user?.id;
  const status = current ? state.status : null;
  const heartbeat = current ? state.heartbeat : null;
  const loading = !current || state.loading;
  const activeAge = heartbeat?.lastActiveAt ? Math.max(0, now - new Date(heartbeat.lastActiveAt).getTime()) : null;
  const activeLabel = activeAge !== null && activeAge < 60_000 ? 'Активен сейчас' : heartbeat?.lastActiveAt
    ? `Был(а) в приложении ${timeAgo(heartbeat.lastActiveAt, now)}` : 'Нет доступных данных';

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-5 pb-6">
        {!own ? <IconButton icon="arrow-back" label="Назад" onPress={() => router.canGoBack() ? router.back() : router.replace('/profile')} /> : null}
        <View>
          <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>Состояние</Text>
          <Text className="mt-2 text-4xl font-black" style={{ color: colors.textPrimary }}>
            {own ? 'Моя активность' : 'Активность пользователя'}
          </Text>
          <Text className="mt-2 text-base" style={{ color: colors.textSecondary }}>Последние данные, которыми поделились в Pulse</Text>
        </View>
        {loading ? <LoadingState message="Загружаем активность..." /> : (
          <>
            <Card>
              <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.textMuted }}>Текущий статус</Text>
              {state.statusError ? <Text className="mt-3" style={{ color: colors.danger }}>{state.statusError}</Text> : status ? (
                <View className="mt-3 gap-2">
                  <Text className="text-xl font-bold" style={{ color: colors.textPrimary }}>
                    {status.emoji ? `${status.emoji} ` : ''}{status.activityType ? activityLabels[status.activityType] : 'Статус'}
                  </Text>
                  {status.text ? <Text className="text-base" style={{ color: colors.textPrimary }}>{status.text}</Text> : null}
                   {status.mood ? <Text style={{ color: colors.pinkText }}>{status.mood}</Text> : null}
                  {status.image ? <Text style={{ color: colors.textSecondary }}>📷 Фото в статусе</Text> : null}
                  <Text className="text-sm" style={{ color: colors.textMuted }}>Опубликован {timeAgo(status.createdAt, now)}</Text>
                  <Button title="Открыть статус" variant="secondary" onPress={() => router.push(`/statuses/${status.id}`)} />
                </View>
              ) : <Text className="mt-3" style={{ color: colors.textSecondary }}>Нет доступного статуса</Text>}
            </Card>
            <Card>
              <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.textMuted }}>Последние сигналы</Text>
              {state.heartbeatError ? <Text className="mt-3" style={{ color: colors.danger }}>{state.heartbeatError}</Text> : null}
              {state.heartbeatUnavailable ? <Text className="mt-3" style={{ color: colors.textSecondary }}>Данные активности недоступны</Text> : null}
              {heartbeat ? <View className="mt-3 gap-4">
                <View>
                  <Text className="text-sm" style={{ color: colors.textMuted }}>Активность</Text>
                  <Text className="text-base font-semibold" style={{ color: colors.textPrimary }}>{activeLabel}</Text>
                </View>
                <View>
                  <Text className="text-sm" style={{ color: colors.textMuted }}>Обновление местоположения</Text>
                  <Text className="text-base font-semibold" style={{ color: colors.textPrimary }}>
                    {heartbeat.lastLocationAt ? timeAgo(heartbeat.lastLocationAt, now) : 'Нет доступных данных'}
                  </Text>
                </View>
                <View>
                  <Text className="text-sm" style={{ color: colors.textMuted }}>Заряд устройства</Text>
                  <Text className="text-base font-semibold" style={{ color: colors.textPrimary }}>
                    {heartbeat.batteryLevel !== null ? `${heartbeat.batteryLevel}%` : 'Нет доступных данных'}
                  </Text>
                </View>
              </View> : null}
            </Card>
            {(state.statusError || state.heartbeatError) && targetId ? (
              <Button title="Повторить загрузку" variant="secondary" onPress={() => load(targetId)} />
            ) : null}
          </>
        )}
      </View>
    </Screen>
  );
}
