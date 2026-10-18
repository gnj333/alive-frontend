import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radius } from '@/shared/theme/tokens';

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
      className="h-12 w-12 items-center justify-center"
      onPress={onPress}
      style={({ pressed }) => ({ backgroundColor: colors.surfaceSecondary, borderRadius: radius.full,
        transform: [{ translateY: pressed ? 1 : 0 }], opacity: pressed ? 0.8 : 1 })}
    >
      <Ionicons color={colors.textPrimary} name={icon} size={22} />
    </Pressable>
  );
}
