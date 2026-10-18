import { ScrollView, Text, Pressable, View } from 'react-native';

import { Avatar } from '@/shared/ui/Avatar';
import { useTheme } from '@/shared/theme/ThemeProvider';
import type { MapLocation } from '../api';
import { isStaleLocation } from '../isStaleLocation';

type Props = { items: MapLocation[]; ownId: string; selectedId: string | null; onSelect: (id: string) => void };

export function MapCanvas({ items, selectedId, onSelect }: Props) {
  const { colors } = useTheme();
  return <ScrollView className="flex-1" contentContainerClassName="px-4 py-4">
    <Text style={{ color: colors.textSecondary }}>Местоположения близких · карта доступна в приложении для iOS и Android</Text>
    {items.map((item) => <Pressable key={item.userId} onPress={() => onSelect(item.userId)} accessibilityRole="button"
      className="min-h-16 flex-row items-center gap-3 border-b py-3" style={{ borderColor: colors.border, backgroundColor: selectedId === item.userId ? colors.violetSubtle : 'transparent' }}>
      <Avatar name={item.displayName ?? item.login} uri={item.avatarUrl ?? undefined} size={44} />
      <View><Text className="font-bold" style={{ color: colors.textPrimary }}>{item.displayName ?? item.login}</Text>
         <Text style={{ color: colors.textSecondary }}>{item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}</Text>
         <Text style={{ color: isStaleLocation(item.updatedAt) ? colors.warning : colors.textSecondary }}>
           {isStaleLocation(item.updatedAt) ? '⚠️ Устаревшая точка · ' : ''}{new Date(item.updatedAt).toLocaleString()}
         </Text></View>
    </Pressable>)}
  </ScrollView>;
}
