import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';

export function GlassCard({ children }: { children: ReactNode }) {
  const { colors, resolvedTheme } = useTheme();
  return (
    <View className="overflow-hidden rounded-3xl border p-5" style={{ borderColor: colors.borderStrong }}>
      <BlurView
        pointerEvents="none"
        intensity={35}
        tint={resolvedTheme}
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.surfaceGlass }]}
      />
      {children}
    </View>
  );
}
