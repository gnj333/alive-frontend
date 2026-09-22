import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme/ThemeProvider';

type ScreenProps = { children: ReactNode; scroll?: boolean };

export function Screen({ children, scroll = false }: ScreenProps) {
  const { colors } = useTheme();
  const content = <View className="flex-1 px-6 py-6">{children}</View>;

  return (
    <SafeAreaView className="flex-1" edges={['top']} style={{ backgroundColor: colors.background }}>
      {scroll ? <ScrollView contentContainerClassName="flex-grow">{content}</ScrollView> : content}
    </SafeAreaView>
  );
}
