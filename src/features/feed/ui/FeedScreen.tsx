import { useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import {
  $feed,
  $feedError,
  $feedErrorMode,
  $isFeedLoading,
  $isFeedLoadingMore,
  $isFeedRefreshing,
  feedLoadMoreRequested,
  feedOpened,
  feedRefreshRequested,
} from '../model';
import { StatusCard } from '@/features/statuses/ui/StatusCard';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { typography } from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';

export function FeedScreen() {
  const [items, error, errorMode, loading, refreshing, loadingMore, open, refresh, loadMore] = useUnit([
    $feed,
    $feedError,
    $feedErrorMode,
    $isFeedLoading,
    $isFeedRefreshing,
    $isFeedLoadingMore,
    feedOpened,
    feedRefreshRequested,
    feedLoadMoreRequested,
  ]);
  const { colors } = useTheme();
  const router = useRouter();

  useFocusEffect(useCallback(() => { open(); }, [open]));

  if (loading) {
    return <Screen><LoadingState message="Собираем новости близких..." /></Screen>;
  }

  if (error && items.length === 0) {
    return <Screen><ErrorState message={error} onRetry={open} /></Screen>;
  }

  const retry = errorMode === 'more' ? loadMore : refresh;

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} colors={[colors.accent]} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.35}
        showsVerticalScrollIndicator={false}
        contentContainerClassName="w-full max-w-3xl self-center pb-8"
        ListHeaderComponent={(
          <View className="mb-6 gap-5">
            <View>
              <Text className="text-sm font-bold uppercase tracking-widest" style={{ color: colors.pinkText }}>Pulse</Text>
              <Text className="mt-2" style={{ color: colors.textPrimary, ...typography.display }}>Что нового</Text>
              <Text className="mt-2 text-base leading-6" style={{ color: colors.textSecondary }}>Как дела у ваших людей</Text>
            </View>
            <Button title="Поделиться статусом" onPress={() => router.push('/create-status')} />
          </View>
        )}
        ListEmptyComponent={<EmptyState title="В ленте пока тихо" description="Создайте статус или добавьте друзей, чтобы оставаться на связи." />}
        ListFooterComponent={(
          <View className="pb-4">
            {loadingMore ? <ActivityIndicator color={colors.accent} /> : null}
            {error && items.length > 0 ? <ErrorState message={error} onRetry={retry} /> : null}
          </View>
        )}
        renderItem={({ item }) => (
          <View className="mb-4">
            <StatusCard
              status={item}
              author={item.author}
              reactionCount={item.reactionCount}
              viewerReaction={item.viewerReaction}
              commentCount={item.commentCount}
              onPress={() => router.push(`/statuses/${item.id}`)}
            />
          </View>
        )}
      />
    </Screen>
  );
}
