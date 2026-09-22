import { View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';

export function Divider() {
  const { colors } = useTheme();
  return <View className="h-px w-full" style={{ backgroundColor: colors.border }} />;
}
