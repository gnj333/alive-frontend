import { ActivityIndicator, Pressable, Text } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';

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
  const { colors } = useTheme();
  const backgroundColor =
    variant === 'primary' ? colors.accent : variant === 'danger' ? colors.danger : colors.surfaceElevated;
  const color = variant === 'secondary' ? colors.textPrimary : colors.onAccent;

  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-12 items-center justify-center rounded-2xl border px-5 py-3 active:opacity-80"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor,
        borderColor: variant === 'secondary' ? colors.borderStrong : backgroundColor,
        opacity: disabled || loading ? 0.5 : pressed ? 0.85 : 1,
      })}
    >
      {loading ? <ActivityIndicator color={color} /> : <Text className="text-base font-bold" style={{ color }}>{title}</Text>}
    </Pressable>
  );
}
