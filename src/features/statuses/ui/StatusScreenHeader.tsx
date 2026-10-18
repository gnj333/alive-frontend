import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { IconButton } from '@/shared/ui/IconButton';

type StatusScreenHeaderProps = { title: string; subtitle?: string; fallback?: '/create-status' | '/statuses' };

export function StatusScreenHeader({ title, subtitle, fallback = '/statuses' }: StatusScreenHeaderProps) {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <View className="gap-4">
      <IconButton icon="arrow-back" label="Назад" onPress={() => router.canGoBack() ? router.back() : router.replace(fallback)} />
      <View>
        <Text className="text-3xl font-black" style={{ color: colors.textPrimary }}>{title}</Text>
        {subtitle ? <Text className="mt-2 leading-5" style={{ color: colors.textSecondary }}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}
