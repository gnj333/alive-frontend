import { useRouter } from 'expo-router';
import { useUnit } from 'effector-react';
import { Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { LocationSettings } from '@/features/location/ui/LocationSettings';
import { $pushError, $pushState, pushRegistrationRequested } from '@/features/notifications/model';
import type { ThemePreference } from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { IconButton } from '@/shared/ui/IconButton';
import { Screen } from '@/shared/ui/Screen';

const options: Array<{ value: ThemePreference; label: string }> = [
  { value: 'system', label: 'Как в системе' },
  { value: 'light', label: 'Светлая' },
  { value: 'dark', label: 'Тёмная' },
];

export function SettingsScreen() {
  const { colors, preference, setPreference } = useTheme();
  const router = useRouter();
  const [pushState, pushError, registerPush] = useUnit([$pushState, $pushError, pushRegistrationRequested]);
  return (
    <Screen>
      <View className="flex-row items-center gap-4">
        <IconButton icon="arrow-back" label="Назад" onPress={() => router.back()} />
        <View><Text className="text-3xl font-black" style={{ color: colors.textPrimary }}>Настройки</Text><Text style={{ color: colors.textSecondary }}>Приватность и внешний вид</Text></View>
      </View>
      <View className="mt-8"><LocationSettings /></View>
      <View className="mt-8"><Card>
        <Text className="mb-2 text-lg font-bold" style={{ color: colors.textPrimary }}>Уведомления</Text>
        <Text className="mb-4" style={{ color: colors.textSecondary }}>
          {pushState === 'enabled' ? 'Уведомления для этого устройства подключены.' : pushState === 'unavailable' ? 'Push доступны на физическом устройстве в сборке приложения.' : pushState === 'loading' ? 'Подключаем уведомления…' : 'Получайте заявки, реакции и комментарии от близких.'}
        </Text>
        {pushError ? <Text className="mb-4" style={{ color: colors.danger }}>{pushError}</Text> : null}
        {pushState !== 'enabled' && pushState !== 'unavailable' ? <Button title="Подключить уведомления" disabled={pushState === 'loading'} onPress={registerPush} /> : null}
      </Card></View>
      <View className="mt-8"><Card>
        <Text className="mb-5 text-lg font-bold" style={{ color: colors.textPrimary }}>Тема</Text>
        <View className="gap-3">
          {options.map((option) => <Button key={option.value} title={`${preference === option.value ? '● ' : ''}${option.label}`} variant={preference === option.value ? 'primary' : 'secondary'} onPress={() => setPreference(option.value)} />)}
        </View>
      </Card></View>
    </Screen>
  );
}
