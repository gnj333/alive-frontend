import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import type { StatusComment } from '../api';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';

type CommentRowProps = {
  comment: StatusComment;
  canDelete: boolean;
  deleting: boolean;
  deleteError: string | null;
  onDelete: () => void;
};

function formatCommentDate(value: string): string {
  return new Intl.DateTimeFormat('ru', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function CommentRow({ comment, canDelete, deleting, deleteError, onDelete }: CommentRowProps) {
  const [confirming, setConfirming] = useState(false);
  const { colors } = useTheme();
  const name = comment.user.displayName ?? comment.user.login;

  return (
    <View className="border-t pt-4" style={{ borderColor: colors.border }}>
      <View className="flex-row items-start gap-3">
        <Avatar name={name} uri={comment.user.avatarUrl ?? undefined} size={40} />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center justify-between gap-3">
            <Text className="min-w-0 flex-1 font-bold" numberOfLines={1} style={{ color: colors.textPrimary }}>{name}</Text>
            <Text className="text-xs" style={{ color: colors.textMuted }}>{formatCommentDate(comment.createdAt)}</Text>
          </View>
          <Text className="mt-2 leading-5" style={{ color: colors.textPrimary }}>{comment.text}</Text>
          {deleteError ? <Text className="mt-2 text-sm" style={{ color: colors.danger }}>{deleteError}</Text> : null}
          {canDelete ? (
            <View className="mt-2 min-h-10 flex-row items-center gap-5">
              {deleting ? <ActivityIndicator color={colors.danger} /> : confirming ? (
                <>
                  <Pressable accessibilityRole="button" onPress={onDelete} className="min-h-10 justify-center">
                    <Text className="font-bold" style={{ color: colors.danger }}>Да, удалить</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={() => setConfirming(false)} className="min-h-10 justify-center">
                    <Text className="font-bold" style={{ color: colors.textSecondary }}>Отмена</Text>
                  </Pressable>
                </>
              ) : (
                <Pressable accessibilityRole="button" onPress={() => setConfirming(true)} className="min-h-10 justify-center">
                  <Text className="font-bold" style={{ color: colors.danger }}>Удалить</Text>
                </Pressable>
              )}
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}
