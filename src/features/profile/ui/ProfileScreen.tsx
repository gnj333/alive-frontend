import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $isProfileLoading, $myProfile, $profileError, myProfileOpened } from '../model';
import { $isAuthSubmitting, logoutRequested } from '@/features/auth/model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { ProfileDetails } from './ProfileDetails';

export function ProfileScreen() {
  const [profile, isLoading, error, load, logout, isLoggingOut] = useUnit([
    $myProfile, $isProfileLoading, $profileError, myProfileOpened, logoutRequested, $isAuthSubmitting,
  ]);
  const { colors } = useTheme();
  const router = useRouter();
  useEffect(() => { load(); }, [load]);

  if (isLoading && !profile) return <Screen><LoadingState message="Загружаем профиль..." /></Screen>;
  return (
    <Screen scroll>
      <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>Аккаунт</Text>
      <Text className="mt-2 text-4xl font-black" style={{ color: colors.textPrimary }}>Профиль</Text>
      <View className="mt-8 flex-1">
        {error && !profile ? <ErrorState message={error} onRetry={load} /> : null}
        {profile ? <ProfileDetails profile={profile} /> : null}
      </View>
      <View className="mt-8 gap-3 pb-4">
        <Button title="Друзья и заявки" onPress={() => router.push('/friends')} disabled={!profile} />
        <Button title="Редактировать профиль" onPress={() => router.push('/edit-profile')} disabled={!profile} />
        <Button title="Настройки темы" variant="secondary" onPress={() => router.push('/settings')} />
        <Button title="Выйти" variant="danger" loading={isLoggingOut} onPress={logout} />
      </View>
    </Screen>
  );
}
