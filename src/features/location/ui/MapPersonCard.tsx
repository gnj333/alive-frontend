import { Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { radius } from '@/shared/theme/tokens';
import type { MapLocation } from '../api';
import { isStaleLocation } from '../isStaleLocation';

type Props = { item: MapLocation; isOwn: boolean; onProfile: () => void };

const activityNames = {
  HOME: 'Дома', WORK: 'На работе', DRIVING: 'В дороге', WALKING: 'Гуляет',
  SLEEPING: 'Спит', BUSY: 'Занят', FREE: 'Свободен', CUSTOM: 'Свой статус',
} as const;

export function MapPersonCard({ item, isOwn, onProfile }: Props) {
  const { colors } = useTheme();
  const name = item.displayName ?? item.login;
  const status = item.status;
  const summary = [status?.emoji, status?.text ?? (status?.activityType ? activityNames[status.activityType] : null)].filter(Boolean).join(' ');
  return <View className="p-5" style={{ backgroundColor: colors.surface, borderRadius: radius.xl }}>
    <View className="flex-row items-center gap-3">
      <Avatar name={name} uri={item.avatarUrl ?? undefined} size={52} />
      <View className="flex-1"><Text className="text-lg font-bold" numberOfLines={1} style={{ color: colors.textPrimary }}>{name}{isOwn ? ' · Вы' : ''}</Text>
        <Text numberOfLines={2} style={{ color: colors.textSecondary }}>{summary || 'Статус не опубликован или недоступен'}</Text></View>
    </View>
    <Text className="my-3" style={{ color: isStaleLocation(item.updatedAt) ? colors.warning : colors.textSecondary }}>
      {isStaleLocation(item.updatedAt) ? '⚠️ Устаревшая точка · ' : 'Местоположение обновлено: '}{new Date(item.updatedAt).toLocaleString()}
    </Text>
    <Button title="Открыть профиль" variant="secondary" onPress={onProfile} />
  </View>;
}
