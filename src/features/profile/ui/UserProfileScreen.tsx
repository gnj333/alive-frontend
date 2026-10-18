import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $isViewedProfileLoading, $viewedProfile, $viewedProfileError, userProfileOpened } from '../model';
import {
  $lastBlockedUserId,
  $socialActionError,
  blockedNavigationHandled,
  socialActionErrorCleared,
} from '@/features/friends/model';
import { RelationshipActions } from '@/features/friends/ui/RelationshipActions';
import { HeartbeatCard } from '@/features/heartbeat/ui/HeartbeatCard';
import { SocialScreenHeader } from '@/features/friends/ui/SocialScreenHeader';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { ProfileDetails } from './ProfileDetails';

type UserProfileScreenProps = { userId: string };

export function UserProfileScreen({ userId }: UserProfileScreenProps) {
  const [profile, isLoading, error, actionError, lastBlockedUserId, load, clearActionError, handleBlockedNavigation] = useUnit([
    $viewedProfile, $isViewedProfileLoading, $viewedProfileError, $socialActionError, $lastBlockedUserId,
    userProfileOpened, socialActionErrorCleared, blockedNavigationHandled,
  ]);
  const { colors } = useTheme();
  const router = useRouter();
  useEffect(() => { clearActionError(); load(userId); }, [clearActionError, load, userId]);
  useEffect(() => {
    if (lastBlockedUserId !== userId) return;
    handleBlockedNavigation();
    if (router.canGoBack()) router.back();
    else router.replace('/friends');
  }, [handleBlockedNavigation, lastBlockedUserId, router, userId]);
  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center">
        <SocialScreenHeader title="Профиль" />
        <View className="mt-8 flex-1">
          {isLoading ? <LoadingState message="Загружаем профиль..." /> : null}
          {error && !isLoading ? <ErrorState message={error} onRetry={() => load(userId)} /> : null}
          {profile && !isLoading ? (
            <View className="gap-5">
              <ProfileDetails profile={profile} />
              <HeartbeatCard userId={profile.id} />
              <Button title="Посмотреть активность" variant="secondary" onPress={() => router.push(`/user/${profile.id}/activity`)} />
              {actionError ? <Text className="text-center" style={{ color: colors.danger }}>{actionError}</Text> : null}
              <RelationshipActions userId={profile.id} relationship={profile.relationship} showBlock />
            </View>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}
