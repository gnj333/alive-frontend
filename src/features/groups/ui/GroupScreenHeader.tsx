import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { IconButton } from '@/shared/ui/IconButton';

type GroupScreenHeaderProps = {
  title: string;
  subtitle?: string | undefined;
  fallback?: '/groups' | '/profile';
  backTo?: '/groups';
};

export function GroupScreenHeader({ title, subtitle, fallback = '/groups', backTo }: GroupScreenHeaderProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const goBack = () => backTo ? router.replace(backTo) : router.canGoBack() ? router.back() : router.replace(fallback);

  return (
    <View className="gap-5">
      <IconButton icon="arrow-back" label="Назад" onPress={goBack} />
      <View>
        <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>Группы</Text>
        <Text className="mt-2 text-4xl font-black" style={{ color: colors.textPrimary }}>{title}</Text>
        {subtitle ? <Text className="mt-2 text-base leading-6" style={{ color: colors.textSecondary }}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}
