import type { ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radius } from '@/shared/theme/tokens';

export function Card({ children }: { children: ReactNode }) {
  const { colors, resolvedTheme, shadows } = useTheme();
  return (
    <View
      className="p-5"
      style={{ backgroundColor: colors.surface, borderRadius: radius.lg,
        borderWidth: resolvedTheme === 'dark' ? 1 : 0, borderColor: colors.border, ...shadows.card }}
    >
      {children}
    </View>
  );
}
