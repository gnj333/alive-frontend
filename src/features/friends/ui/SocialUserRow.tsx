import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { SocialUser } from '../api';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';
import { Divider } from '@/shared/ui/Divider';

type SocialUserRowProps = {
  user: SocialUser;
  onOpen?: () => void;
  children?: ReactNode;
};

export function SocialUserRow({ user, onOpen, children }: SocialUserRowProps) {
  const { colors } = useTheme();
  const name = user.displayName ?? user.login;

  return (
    <View className="pt-3">
      <Pressable
        accessibilityRole={onOpen ? 'link' : undefined}
        className="flex-row items-center gap-4 active:opacity-70"
        disabled={!onOpen}
        onPress={onOpen}
      >
        <Avatar name={name} uri={user.avatarUrl ?? undefined} size={48} />
        <View className="min-w-0 flex-1">
          <Text className="text-base font-semibold" numberOfLines={1} style={{ color: colors.textPrimary }}>{name}</Text>
          <Text className="mt-0.5" numberOfLines={1} style={{ color: colors.textMuted }}>@{user.login}</Text>
          {user.mood ? <Text className="mt-1" numberOfLines={1} style={{ color: colors.pinkText }}>{user.mood}</Text> : null}
        </View>
      </Pressable>
      {children ? <View className="mb-3 ml-16 mt-2 gap-2">{children}</View> : null}
      <View className="mt-3"><Divider /></View>
    </View>
  );
}
