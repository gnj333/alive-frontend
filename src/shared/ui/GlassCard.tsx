import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';

import { useTheme } from '@/shared/theme/ThemeProvider';

export function GlassCard({ children }: { children: ReactNode }) {
  const { colors, resolvedTheme } = useTheme();
  return (
    <BlurView
      className="overflow-hidden rounded-3xl border p-5"
      intensity={35}
      tint={resolvedTheme}
      style={{ backgroundColor: colors.surfaceGlass, borderColor: colors.borderStrong }}
    >
      {children}
    </BlurView>
  );
}
