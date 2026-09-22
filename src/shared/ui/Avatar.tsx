import { Image, Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';

type AvatarProps = { name: string; uri?: string | undefined; size?: number };

export function Avatar({ name, uri, size = 56 }: AvatarProps) {
  const { colors } = useTheme();
  if (uri) {
    return <Image accessibilityLabel={name} source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
  }
  return (
    <View
      className="items-center justify-center"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.accentSecondary }}
    >
      <Text className="text-lg font-bold" style={{ color: colors.onAccent }}>{name.slice(0, 1).toUpperCase()}</Text>
    </View>
  );
}
