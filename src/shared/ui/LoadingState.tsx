import { ActivityIndicator, Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';

export function LoadingState({ message = 'Загрузка...' }: { message?: string }) {
  const { colors } = useTheme();
  return (
    <View className="flex-1 items-center justify-center gap-3">
      <ActivityIndicator color={colors.accent} size="large" />
      <Text style={{ color: colors.textSecondary }}>{message}</Text>
    </View>
  );
}
