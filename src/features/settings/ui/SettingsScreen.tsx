import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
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
  return (
    <Screen>
      <View className="flex-row items-center gap-4">
        <IconButton icon="arrow-back" label="Назад" onPress={() => router.back()} />
        <View><Text className="text-3xl font-black" style={{ color: colors.textPrimary }}>Настройки</Text><Text style={{ color: colors.textSecondary }}>Внешний вид приложения</Text></View>
      </View>
      <View className="mt-8"><Card>
        <Text className="mb-5 text-lg font-bold" style={{ color: colors.textPrimary }}>Тема</Text>
        <View className="gap-3">
          {options.map((option) => <Button key={option.value} title={`${preference === option.value ? '● ' : ''}${option.label}`} variant={preference === option.value ? 'primary' : 'secondary'} onPress={() => setPreference(option.value)} />)}
        </View>
      </Card></View>
    </Screen>
  );
}
