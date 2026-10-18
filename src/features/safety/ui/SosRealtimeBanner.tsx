import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnit } from 'effector-react';
import { $currentUser } from '@/features/auth/model';
import { $sos, sosAlertDismissed } from '../sosModel';
import { useTheme } from '@/shared/theme/ThemeProvider';

export function SosRealtimeBanner() {
  const [user, state, dismiss] = useUnit([$currentUser, $sos, sosAlertDismissed]);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const id = state.userId === user?.id ? state.alertId : null;
  if (!id) return null;
  return <View className="absolute left-4 right-4 z-50 flex-row items-center rounded-2xl p-4" style={{ top: insets.top + 8, backgroundColor: colors.danger }}>
    <Pressable className="min-h-12 flex-1 justify-center" accessibilityRole="button" onPress={() => { dismiss(); router.push(`/sos/${id}`); }}>
      <Text className="text-lg font-bold text-white">SOS от близкого</Text>
      <Text className="text-white">Открыть событие и точку на карте</Text>
    </Pressable>
    <Pressable className="min-h-12 min-w-12 items-center justify-center" accessibilityRole="button" accessibilityLabel="Закрыть оповещение" onPress={dismiss}>
      <Text className="text-xl text-white">✕</Text>
    </Pressable>
  </View>;
}
