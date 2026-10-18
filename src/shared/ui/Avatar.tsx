import { Image, Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radius } from '@/shared/theme/tokens';

type AvatarProps = {
  name: string;
  uri?: string | undefined;
  size?: number;
  variant?: 'small' | 'medium' | 'large';
  ringColor?: string;
  online?: boolean;
  statusBadge?: string;
  selected?: boolean;
};

const variantSizes = { small: 40, medium: 56, large: 104 } as const;

export function Avatar({ name, uri, size, variant = 'medium', ringColor, online = false, statusBadge, selected = false }: AvatarProps) {
  const { colors } = useTheme();
  const diameter = size ?? variantSizes[variant];
  const ring = ringColor ?? (selected ? colors.accent : colors.surface);
  const avatar = uri ? (
    <Image accessibilityLabel={name} source={{ uri }} style={{ width: diameter, height: diameter, borderRadius: radius.full }} />
  ) : (
    <View className="items-center justify-center" style={{ width: diameter, height: diameter, borderRadius: radius.full, backgroundColor: colors.violetSubtle }}>
      <Text style={{ color: colors.accent, fontSize: diameter * 0.38, fontWeight: '700' }}>{name.slice(0, 1).toUpperCase()}</Text>
    </View>
  );

  return (
    <View style={{ width: diameter + 6, height: diameter + 6 }}>
      <View style={{ borderRadius: radius.full, borderWidth: 3, borderColor: ring }}>{avatar}</View>
      {online || statusBadge ? (
        <View className="absolute bottom-0 right-0 items-center justify-center"
          style={{ minWidth: statusBadge ? 22 : 14, height: statusBadge ? 22 : 14, borderRadius: radius.full,
            backgroundColor: online && !statusBadge ? colors.green : colors.yellowSolid,
            borderColor: colors.surface, borderWidth: 2 }}>
          {statusBadge ? <Text style={{ fontSize: 12, lineHeight: 16 }}>{statusBadge}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}
