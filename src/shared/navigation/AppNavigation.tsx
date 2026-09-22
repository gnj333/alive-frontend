import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthGate } from '@/features/auth/ui/AuthGate';
import { useTheme } from '@/shared/theme/ThemeProvider';

export function AppNavigation() {
  const { resolvedTheme } = useTheme();
  return (
    <AuthGate>
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }} />
    </AuthGate>
  );
}
