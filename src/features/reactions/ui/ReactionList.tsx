import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import type { Reaction } from '../api';
import { reactionEmoji } from '../reactionOptions';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';

type ReactionListProps = {
  items: Reaction[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
};

export function ReactionList({ items, loading, error, onRetry }: ReactionListProps) {
  const { colors } = useTheme();

  return (
    <Card>
      <Text className="text-lg font-black" style={{ color: colors.textPrimary }}>Реакции</Text>
      {loading ? <ActivityIndicator className="mt-5" color={colors.accent} /> : null}
      {error && !loading ? (
        <View className="mt-4 items-start gap-3">
          <Text style={{ color: colors.danger }}>{error}</Text>
          <Pressable accessibilityRole="button" onPress={onRetry}>
            <Text className="font-bold" style={{ color: colors.accent }}>Повторить</Text>
          </Pressable>
        </View>
      ) : null}
      {!loading && !error && items.length === 0 ? (
        <Text className="mt-3 leading-5" style={{ color: colors.textSecondary }}>Пока никто не отреагировал.</Text>
      ) : null}
      {!loading && !error && items.length > 0 ? (
        <View className="mt-4 gap-4">
          {items.map((reaction) => {
            const name = reaction.user.displayName ?? reaction.user.login;
            return (
              <View key={reaction.id} className="flex-row items-center gap-3">
                <Avatar name={name} uri={reaction.user.avatarUrl ?? undefined} size={40} />
                <View className="min-w-0 flex-1">
                  <Text className="font-bold" numberOfLines={1} style={{ color: colors.textPrimary }}>{name}</Text>
                  <Text className="text-sm" numberOfLines={1} style={{ color: colors.textMuted }}>@{reaction.user.login}</Text>
                </View>
                <Text className="text-2xl">{reactionEmoji[reaction.type]}</Text>
              </View>
            );
          })}
        </View>
      ) : null}
    </Card>
  );
}
