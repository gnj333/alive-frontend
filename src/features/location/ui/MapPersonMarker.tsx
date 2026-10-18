import { View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radius } from '@/shared/theme/tokens';
import { Avatar } from '@/shared/ui/Avatar';

type MapPersonMarkerProps = { name: string; uri?: string | undefined; selected: boolean; own: boolean; stale: boolean };

export function MapPersonMarker({ name, uri, selected, own, stale }: MapPersonMarkerProps) {
  const { colors, shadows } = useTheme();
  const ring = stale ? colors.warning : own ? colors.cyan : selected ? colors.pinkSolid : colors.accent;
  return (
    <View className="items-center" style={{ paddingBottom: 7 }}>
      <View className="items-center justify-center" style={{ backgroundColor: ring, borderRadius: radius.xl,
        padding: selected ? 4 : 2, ...shadows.floating }}>
        <Avatar name={name} uri={uri} size={selected ? 48 : 40} ringColor={colors.surface} />
      </View>
      <View style={{ width: 10, height: 10, backgroundColor: ring, transform: [{ rotate: '45deg' }],
        marginTop: -6, borderBottomRightRadius: 3 }} />
    </View>
  );
}
