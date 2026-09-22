import type { ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';

export function Card({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      className="rounded-3xl border p-5"
      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
    >
      {children}
    </View>
  );
}
