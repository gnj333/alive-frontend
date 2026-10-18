import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import type { FamilyPerson } from '../model';
import { activityLabels } from '@/features/statuses/statusOptions';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

function relativeTime(timestamp: string, now: number): string {
  const minutes = Math.max(0, Math.floor((now - new Date(timestamp).getTime()) / 60_000));
  if (minutes < 1) return 'сейчас';
  if (minutes < 60) return `${minutes} мин назад`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} ч назад`;
  return `${Math.floor(minutes / 1440)} д назад`;
}

export function FamilyPersonCard({ person, now }: { person: FamilyPerson; now: number }) {
  const { colors } = useTheme();
  const router = useRouter();
  const { id, login, displayName, avatarUrl } = person.member.user;
  const name = displayName ?? login;
  const status = person.status;
  const lastActive = person.heartbeat?.lastActiveAt;
  const age = lastActive ? Math.max(0, now - new Date(lastActive).getTime()) : null;
  const activity = !lastActive || age === null ? '⚪ Нет доступных данных об активности'
    : `${age < 5 * 60_000 ? '🟢' : age < 60 * 60_000 ? '🟡' : '🔴'} ${age < 60_000 ? 'активен сейчас' : relativeTime(lastActive, now)}`;

  return <Card>
    <View className="flex-row items-center gap-3">
      <Avatar name={name} uri={avatarUrl ?? undefined} size={52} />
      <View className="flex-1">
        <Text className="text-lg font-bold" numberOfLines={2} style={{ color: colors.textPrimary }}>{name}</Text>
        <Text style={{ color: colors.textSecondary }}>@{login}</Text>
      </View>
    </View>
    <View className="mt-4 gap-2">
      <Text style={{ color: colors.textPrimary }}>
        {status ? `${status.emoji ? `${status.emoji} ` : ''}${status.activityType ? activityLabels[status.activityType] : status.text ?? 'Статус'}` : 'Статус недоступен'}
      </Text>
      {status?.activityType && status.text ? <Text numberOfLines={2} style={{ color: colors.textSecondary }}>{status.text}</Text> : null}
      <Text style={{ color: colors.textSecondary }}>{activity}</Text>
      <Text style={{ color: colors.textSecondary }}>🔋 {person.heartbeat?.batteryLevel !== null && person.heartbeat?.batteryLevel !== undefined ? `${person.heartbeat.batteryLevel}%` : 'Нет доступных данных'}</Text>
      <Text style={{ color: colors.textSecondary }}>📍 {person.locationAvailable ? 'Местоположение доступно' : 'Местоположение недоступно'}</Text>
      {person.error ? <Text style={{ color: colors.danger }}>Часть данных не загрузилась. Обновите экран.</Text> : null}
    </View>
    <View className="mt-4 gap-2">
      <Button title="Профиль" variant="secondary" onPress={() => router.push(`/user/${id}`)} />
      <View className="flex-row gap-2">
        <View className="flex-1"><Button title="Активность" variant="secondary" onPress={() => router.push(`/user/${id}/activity`)} /></View>
        {person.locationAvailable ? <View className="flex-1"><Button title="На карте" variant="secondary"
          onPress={() => router.push({ pathname: '/map', params: { userId: id } })} /></View> : null}
      </View>
    </View>
  </Card>;
}
