import { Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';

export function EmptyState({ title, description }: { title: string; description: string }) {
  const { colors } = useTheme();
  return (
    <View className="items-center py-10">
      <Text className="text-xl font-bold" style={{ color: colors.textPrimary }}>{title}</Text>
      <Text className="mt-2 text-center" style={{ color: colors.textSecondary }}>{description}</Text>
    </View>
  );
}
