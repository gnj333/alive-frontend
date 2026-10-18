import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $currentUser } from '@/features/auth/model';
import {
  $commentCount,
  $commentDeleteError,
  $commentsError,
  $isCommentsLoading,
  $pendingCommentIds,
  $statusComments,
  commentDeleteRequested,
  commentsOpened,
} from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Card } from '@/shared/ui/Card';
import { CommentRow } from './CommentRow';

type CommentListProps = { statusId: string };

export function CommentList({ statusId }: CommentListProps) {
  const [user, items, count, loading, error, pendingIds, deleteError, retry, remove] = useUnit([
    $currentUser,
    $statusComments,
    $commentCount,
    $isCommentsLoading,
    $commentsError,
    $pendingCommentIds,
    $commentDeleteError,
    commentsOpened,
    commentDeleteRequested,
  ]);
  const { colors } = useTheme();

  return (
    <Card>
      <Text className="text-lg font-black" style={{ color: colors.textPrimary }}>Комментарии · {count}</Text>
      {loading ? <ActivityIndicator className="mt-5" color={colors.accent} /> : null}
      {error && !loading ? (
        <View className="mt-4 items-start gap-3">
          <Text style={{ color: colors.danger }}>{error}</Text>
          <Pressable accessibilityRole="button" className="min-h-10 justify-center" onPress={() => retry(statusId)}>
            <Text className="font-bold" style={{ color: colors.accent }}>Повторить</Text>
          </Pressable>
        </View>
      ) : null}
      {!loading && !error && items.length === 0 ? (
        <Text className="mt-3 leading-5" style={{ color: colors.textSecondary }}>Комментариев пока нет.</Text>
      ) : null}
      {!loading && !error && items.length > 0 ? (
        <View className="mt-4 gap-4">
          {items.map((comment) => (
            <CommentRow
              key={comment.id}
              comment={comment}
              canDelete={comment.user.id === user?.id}
              deleting={pendingIds.includes(comment.id)}
              deleteError={deleteError?.id === comment.id ? deleteError.message : null}
              onDelete={() => remove({ statusId, commentId: comment.id })}
            />
          ))}
        </View>
      ) : null}
    </Card>
  );
}
