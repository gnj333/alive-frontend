import { Text, View } from 'react-native';

import type { MyProfile, ViewedUserProfile } from '../api';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';
import { Card } from '@/shared/ui/Card';

type ProfileDetailsProps = { profile: MyProfile | ViewedUserProfile };

export function ProfileDetails({ profile }: ProfileDetailsProps) {
  const { colors } = useTheme();
  const name = profile.displayName ?? profile.login;
  return (
    <View className="gap-5">
      <View className="items-center">
        <Avatar name={name} uri={profile.avatarUrl ?? undefined} size={112} />
        <Text className="mt-4 text-center text-3xl font-black" style={{ color: colors.textPrimary }}>{name}</Text>
        <Text className="mt-1 text-base" style={{ color: colors.textMuted }}>@{profile.login}</Text>
        {profile.mood ? (
          <View className="mt-4 rounded-full px-4 py-2" style={{ backgroundColor: colors.surfaceElevated }}>
            <Text className="font-semibold" style={{ color: colors.accentSecondary }}>{profile.mood}</Text>
          </View>
        ) : null}
      </View>
      <Card>
        <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.textMuted }}>О себе</Text>
        <Text className="mt-3 text-base leading-6" style={{ color: profile.bio ? colors.textPrimary : colors.textMuted }}>
          {profile.bio ?? 'Пользователь пока ничего не рассказал о себе.'}
        </Text>
      </Card>
    </View>
  );
}
