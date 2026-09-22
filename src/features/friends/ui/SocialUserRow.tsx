import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { SocialUser } from '../api';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';

type SocialUserRowProps = {
  user: SocialUser;
  onOpen?: () => void;
  children?: ReactNode;
};

export function SocialUserRow({ user, onOpen, children }: SocialUserRowProps) {
  const { colors } = useTheme();
  const name = user.displayName ?? user.login;

  return (
    <Card>
      <Pressable
        accessibilityRole={onOpen ? 'link' : undefined}
        className="flex-row items-center gap-4 active:opacity-70"
        disabled={!onOpen}
        onPress={onOpen}
      >
        <Avatar name={name} uri={user.avatarUrl ?? undefined} />
        <View className="min-w-0 flex-1">
          <Text className="text-lg font-bold" numberOfLines={1} style={{ color: colors.textPrimary }}>{name}</Text>
          <Text className="mt-0.5" numberOfLines={1} style={{ color: colors.textMuted }}>@{user.login}</Text>
          {user.mood ? <Text className="mt-1" numberOfLines={1} style={{ color: colors.accentSecondary }}>{user.mood}</Text> : null}
        </View>
      </Pressable>
      {children ? <View className="mt-4 gap-2">{children}</View> : null}
    </Card>
  );
}
