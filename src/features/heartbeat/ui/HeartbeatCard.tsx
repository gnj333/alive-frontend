import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $heartbeat, heartbeatOpened } from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

function relativeActivity(timestamp: string, now: number): string {
  const minutes = Math.max(0, Math.floor((now - new Date(timestamp).getTime()) / 60_000));
  if (minutes < 1) return 'сейчас';
  if (minutes < 60) return `${minutes} мин назад`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ч назад`;
  return `${Math.floor(hours / 24)} д назад`;
}

export function HeartbeatCard({ userId }: { userId: string }) {
  const [state, load] = useUnit([$heartbeat, heartbeatOpened]);
  const { colors } = useTheme();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { load(userId); }, [load, userId]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  const data = state.userId === userId ? state.data : null;
  const age = data?.lastActiveAt ? Math.max(0, now - new Date(data.lastActiveAt).getTime()) : null;
  const activityState = age === null ? 'UNKNOWN' : age < 5 * 60_000 ? 'ACTIVE' : age < 60 * 60_000 ? 'RECENTLY_ACTIVE' : 'INACTIVE';
  const activityText = data?.lastActiveAt ? (age !== null && age < 60_000 ? 'активен сейчас' : relativeActivity(data.lastActiveAt, now)) : 'Нет данных об активности';
  return (
    <Card>
      <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.textMuted }}>Digital Heartbeat</Text>
      {state.userId === userId && state.loading ? <Text className="mt-3" style={{ color: colors.textSecondary }}>Загружаем активность…</Text> : null}
      {state.userId === userId && state.error ? <View className="mt-3 gap-2"><Text style={{ color: colors.danger }}>{state.error}</Text><Button title="Повторить" variant="secondary" onPress={() => load(userId)} /></View> : null}
      {data ? <View className="mt-3 gap-2">
        <Text style={{ color: colors.textPrimary }} accessibilityLabel={`Активность: ${activityText}`}>
          {activityState === 'ACTIVE' ? '🟢' : activityState === 'RECENTLY_ACTIVE' ? '🟡' : activityState === 'INACTIVE' ? '🔴' : '⚪'} {activityText}
        </Text>
        {data.lastLocationAt ? <Text style={{ color: colors.textSecondary }}>📍 Местоположение обновлено {relativeActivity(data.lastLocationAt, now)}</Text> : null}
        {data.batteryLevel !== null ? <Text style={{ color: colors.textSecondary }}>🔋 Заряд {data.batteryLevel}%</Text> : null}
      </View> : null}
      {state.userId === userId && state.unavailable ? <Text className="mt-3" style={{ color: colors.textSecondary }}>Данные активности недоступны</Text> : null}
    </Card>
  );
}
