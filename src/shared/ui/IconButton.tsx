import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';

type IconButtonProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
};

export function IconButton({ icon, label, onPress }: IconButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      className="h-12 w-12 items-center justify-center rounded-full border"
      onPress={onPress}
      style={{ backgroundColor: colors.surfaceElevated, borderColor: colors.borderStrong }}
    >
      <Ionicons color={colors.textPrimary} name={icon} size={22} />
    </Pressable>
  );
}
