import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $statusViews, $viewsError, $viewsLoading, viewsOpened } from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';

type StatusViewListProps = { statusId: string };

export function StatusViewList({ statusId }: StatusViewListProps) {
  const [items, loading, error, reload] = useUnit([$statusViews, $viewsLoading, $viewsError, viewsOpened]);
  const { colors } = useTheme();
  return (
    <Card>
      <Text className="text-lg font-black" style={{ color: colors.textPrimary }}>Просмотрели · {items.length}</Text>
      {loading ? <ActivityIndicator className="mt-5" color={colors.accent} /> : null}
      {error && !loading ? (
        <View className="mt-4 gap-2">
          <Text style={{ color: colors.danger }}>{error}</Text>
          <Pressable accessibilityRole="button" className="min-h-10 justify-center" onPress={() => reload(statusId)}>
            <Text className="font-bold" style={{ color: colors.accent }}>Повторить</Text>
          </Pressable>
        </View>
      ) : null}
      {!loading && !error && items.length === 0 ? <Text className="mt-3" style={{ color: colors.textSecondary }}>Пока никто не просмотрел.</Text> : null}
      {!loading && !error && items.length > 0 ? (
        <View className="mt-4 gap-4">
          {items.map((view) => {
            const name = view.user.displayName ?? view.user.login;
            return (
              <View key={view.id} className="flex-row items-center gap-3">
                <Avatar name={name} uri={view.user.avatarUrl ?? undefined} size={40} />
                <View className="min-w-0 flex-1">
                  <Text className="font-bold" numberOfLines={1} style={{ color: colors.textPrimary }}>{name}</Text>
                  <Text className="text-sm" numberOfLines={1} style={{ color: colors.textMuted }}>@{view.user.login}</Text>
                </View>
              </View>
            );
          })}
        </View>
      ) : null}
    </Card>
  );
}
