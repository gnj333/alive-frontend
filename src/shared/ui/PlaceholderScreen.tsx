import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { Screen } from './Screen';

type PlaceholderScreenProps = {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
};

export function PlaceholderScreen({
  eyebrow,
  title,
  description,
  children,
}: PlaceholderScreenProps) {
  const { colors } = useTheme();
  return (
    <Screen>
      <View className="flex-1 pt-6">
        <Text className="text-xs font-semibold uppercase tracking-widest" style={{ color: colors.accent }}>{eyebrow}</Text>
        <Text className="mt-3 text-4xl font-bold tracking-tight" style={{ color: colors.textPrimary }}>{title}</Text>
        <Text className="mt-4 max-w-md text-lg leading-7" style={{ color: colors.textSecondary }}>{description}</Text>
        {children}
      </View>
    </Screen>
  );
}
