import { ActivityIndicator, Pressable, Text } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radius, typography } from '@/shared/theme/tokens';

type ButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
};

export function Button({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
}: ButtonProps) {
  const { colors, resolvedTheme, shadows } = useTheme();
  const backgroundColor =
    variant === 'primary' ? colors.accent : variant === 'danger' ? colors.pinkSubtle : colors.surfaceSecondary;
  const color = variant === 'primary' ? colors.accent : variant === 'danger' ? colors.danger : colors.textPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      className="min-h-13 items-center justify-center px-5 py-3"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor,
        borderRadius: radius.md,
        transform: [{ translateY: pressed ? 2 : 0 }],
        ...(variant === 'primary' && resolvedTheme === 'light' && !pressed ? shadows.floating : {}),
        opacity: disabled || loading ? 0.5 : pressed ? 0.92 : 1,
      })}
    >
      {loading ? <ActivityIndicator color={color} /> : <Text style={{ color, ...typography.body, fontWeight: '600' }}>{title}</Text>}
    </Pressable>
  );
}
