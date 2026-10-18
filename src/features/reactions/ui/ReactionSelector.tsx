import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import type { ReactionType } from '../api';
import {
  $pendingReactionStatusIds,
  $reactionActionError,
  reactionDeleteRequested,
  reactionSetRequested,
} from '../model';
import { reactionOptions } from '../reactionOptions';
import { useTheme } from '@/shared/theme/ThemeProvider';

type ReactionSelectorProps = {
  statusId: string;
  reactionCount: number;
  viewerReaction: ReactionType | null;
};

export function ReactionSelector({ statusId, reactionCount, viewerReaction }: ReactionSelectorProps) {
  const [pendingIds, actionError, setReaction, deleteReaction] = useUnit([
    $pendingReactionStatusIds,
    $reactionActionError,
    reactionSetRequested,
    reactionDeleteRequested,
  ]);
  const { colors } = useTheme();
  const pending = pendingIds.includes(statusId);

  return (
    <View>
      <View className="flex-row flex-wrap items-center gap-1">
        {reactionOptions.map((option) => {
          const selected = viewerReaction === option.type;
          return (
            <Pressable
              key={option.type}
              accessibilityRole="button"
              accessibilityLabel={selected ? `Убрать реакцию ${option.label}` : `Поставить реакцию ${option.label}`}
              accessibilityState={{ disabled: pending, selected }}
              disabled={pending}
              className="h-10 w-10 items-center justify-center rounded-full"
              style={({ pressed }) => ({
                backgroundColor: selected ? colors.yellowSubtle : 'transparent',
                transform: [{ scale: pressed ? 0.9 : 1 }],
                opacity: pending ? 0.55 : pressed ? 0.7 : 1,
              })}
              onPress={() => selected
                ? deleteReaction(statusId)
                : setReaction({ statusId, type: option.type })}
            >
              <Text className="text-xl">{option.emoji}</Text>
            </Pressable>
          );
        })}
        {pending ? <ActivityIndicator className="ml-1" size="small" color={colors.accent} /> : (
          <Text className="ml-1 text-sm font-semibold" style={{ color: colors.textSecondary }}>{reactionCount}</Text>
        )}
      </View>
      {actionError?.statusId === statusId ? (
        <Text className="mt-2 text-sm" style={{ color: colors.danger }}>{actionError.message}</Text>
      ) : null}
    </View>
  );
}
