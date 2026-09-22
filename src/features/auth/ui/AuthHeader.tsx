import { Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';

export function AuthHeader({ title, description }: { title: string; description: string }) {
  const { colors } = useTheme();
  return (
    <View className="mb-8">
      <View className="mb-6 h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: colors.accent }}>
        <Text className="text-2xl font-black" style={{ color: colors.onAccent }}>P</Text>
      </View>
      <Text className="text-4xl font-black tracking-tight" style={{ color: colors.textPrimary }}>{title}</Text>
      <Text className="mt-3 text-base leading-6" style={{ color: colors.textSecondary }}>{description}</Text>
    </View>
  );
}
