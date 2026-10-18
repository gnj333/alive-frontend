import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthGate } from '@/features/auth/ui/AuthGate';
import { RealtimeConnection } from '@/features/realtime/RealtimeConnection';
import { LocationSharing } from '@/features/location/LocationSharing';
import { HeartbeatReporter } from '@/features/heartbeat/HeartbeatReporter';
import { NotificationConnection } from '@/features/notifications/NotificationConnection';
import { SosRealtimeBanner } from '@/features/safety/ui/SosRealtimeBanner';
import { useTheme } from '@/shared/theme/ThemeProvider';

export function AppNavigation() {
  const { resolvedTheme } = useTheme();
  return (
    <AuthGate>
      <RealtimeConnection />
      <LocationSharing />
      <HeartbeatReporter />
      <NotificationConnection />
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }} />
      <SosRealtimeBanner />
    </AuthGate>
  );
}
