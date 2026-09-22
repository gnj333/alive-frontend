import { useEffect, type ReactNode } from 'react';
import { useSegments, useRouter } from 'expo-router';
import { useUnit } from 'effector-react';

import { $isAuthenticated, $isSessionRestored, authRestoreRequested } from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { LoadingState } from '@/shared/ui/LoadingState';
import { View } from 'react-native';

export function AuthGate({ children }: { children: ReactNode }) {
  const [isAuthenticated, isRestored, restore] = useUnit([
    $isAuthenticated,
    $isSessionRestored,
    authRestoreRequested,
  ]);
  const segments = useSegments();
  const router = useRouter();
  const { colors } = useTheme();

  useEffect(() => {
    restore();
  }, [restore]);

  useEffect(() => {
    if (!isRestored) return;
    const isAuthRoute = segments[0] === '(auth)';
    if (!isAuthenticated && !isAuthRoute) router.replace('/login');
    if (isAuthenticated && isAuthRoute) router.replace('/feed');
  }, [isAuthenticated, isRestored, router, segments]);

  if (!isRestored) {
    return <View className="flex-1" style={{ backgroundColor: colors.background }}><LoadingState message="Восстанавливаем сессию..." /></View>;
  }
  return children;
}
