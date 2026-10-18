import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { Status } from '../api';
import { activityLabels } from '../statusOptions';
import type { ReactionType } from '@/features/reactions/api';
import { ReactionSelector } from '@/features/reactions/ui/ReactionSelector';
import type { paths } from '@/shared/api/generated/schema';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';
import { ProtectedStatusImage } from './ProtectedStatusImage';

type FeedItem = paths['/feed']['get']['responses'][200]['content']['application/json']['items'][number];
type StatusCardProps = {
  status: Status;
  author?: FeedItem['author'];
  reactionCount?: number;
  viewerReaction?: ReactionType | null;
  commentCount?: number;
  onPress?: () => void;
};

function formatStatusDate(value: string): string {
  return new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

export function StatusCard({ status, author, reactionCount, viewerReaction, commentCount, onPress }: StatusCardProps) {
  const { colors } = useTheme();
  const authorName = author?.displayName ?? author?.login;
  const statusContent = (
    <View className="gap-4">
      {author && authorName ? (
        <View className="flex-row items-center gap-3">
          <Avatar name={authorName} uri={author.avatarUrl ?? undefined} size={44} />
          <View className="min-w-0 flex-1">
            <Text className="text-base font-semibold" numberOfLines={1} style={{ color: colors.textPrimary }}>{authorName}</Text>
            <Text className="text-sm" numberOfLines={1} style={{ color: colors.textMuted }}>@{author.login}</Text>
          </View>
          <Text className="text-xs" style={{ color: colors.textMuted }}>{formatStatusDate(status.createdAt)}</Text>
        </View>
      ) : null}
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1 flex-row items-center gap-3">
          {status.emoji ? <Text className="text-4xl">{status.emoji}</Text> : null}
          <View className="min-w-0 flex-1">
             <Text className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
              {status.activityType ? activityLabels[status.activityType] : 'Статус'}
            </Text>
             {status.mood ? <Text className="mt-1" style={{ color: colors.pinkText }}>{status.mood}</Text> : null}
          </View>
        </View>
        {!author ? <Text className="text-xs" style={{ color: colors.textMuted }}>{formatStatusDate(status.createdAt)}</Text> : null}
      </View>
      {status.text ? <Text className="text-base leading-6" style={{ color: colors.textPrimary }}>{status.text}</Text> : null}
      {status.image ? <ProtectedStatusImage image={status.image} /> : null}
    </View>
  );
  return (
    <Card>
      <View className="gap-4">
        {onPress ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Открыть статус ${authorName ?? ''}`} onPress={onPress}>
            {statusContent}
          </Pressable>
        ) : statusContent}
        {reactionCount !== undefined && viewerReaction !== undefined && commentCount !== undefined ? (
          <View className="border-t pt-3" style={{ borderColor: colors.border }}>
            <ReactionSelector statusId={status.id} reactionCount={reactionCount} viewerReaction={viewerReaction} />
            <Pressable
              accessibilityRole={onPress ? 'button' : undefined}
              accessibilityLabel={`${commentCount} комментариев. Открыть обсуждение`}
              disabled={!onPress}
              onPress={onPress}
              className="mt-2 min-h-10 flex-row items-center gap-2"
            >
              <Ionicons name="chatbubble-outline" size={18} color={colors.accent} />
              <Text className="text-sm font-semibold" style={{ color: colors.textSecondary }}>{commentCount}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Card>
  );
}
