import { Pressable, Text, View } from 'react-native';

import type { GroupMember } from '../api';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { Divider } from '@/shared/ui/Divider';

type GroupMemberRowProps = {
  user: GroupMember['user'];
  actionTitle: string;
  actionVariant?: 'primary' | 'secondary' | 'danger';
  pending: boolean;
  onOpen: () => void;
  onAction: () => void;
};

export function GroupMemberRow({ user, actionTitle, actionVariant = 'primary', pending, onOpen, onAction }: GroupMemberRowProps) {
  const { colors } = useTheme();
  const name = user.displayName ?? user.login;

  return (
    <View className="pt-3">
      <Pressable accessibilityRole="link" className="flex-row items-center gap-4 active:opacity-70" onPress={onOpen}>
        <Avatar name={name} uri={user.avatarUrl ?? undefined} size={48} />
        <View className="min-w-0 flex-1">
          <Text className="text-base font-semibold" numberOfLines={1} style={{ color: colors.textPrimary }}>{name}</Text>
          <Text className="mt-0.5" numberOfLines={1} style={{ color: colors.textMuted }}>@{user.login}</Text>
          {user.mood ? <Text className="mt-1" numberOfLines={1} style={{ color: colors.pinkText }}>{user.mood}</Text> : null}
        </View>
      </Pressable>
      <View className="mb-3 ml-16 mt-2">
        <Button title={actionTitle} variant={actionVariant} loading={pending} onPress={onAction} />
      </View>
      <Divider />
    </View>
  );
}
