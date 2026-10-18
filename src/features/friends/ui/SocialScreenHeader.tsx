import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { typography } from '@/shared/theme/tokens';
import { IconButton } from '@/shared/ui/IconButton';

type SocialScreenHeaderProps = {
  title: string;
  subtitle?: string;
  fallback?: '/friends' | '/profile';
};

export function SocialScreenHeader({ title, subtitle, fallback = '/friends' }: SocialScreenHeaderProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const goBack = () => router.canGoBack() ? router.back() : router.replace(fallback);

  return (
    <View className="gap-5">
      <IconButton icon="arrow-back" label="Назад" onPress={goBack} />
      <View>
        <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.pinkText }}>Общение</Text>
        <Text className="mt-2" style={{ color: colors.textPrimary, ...typography.display }}>{title}</Text>
        {subtitle ? <Text className="mt-2 text-base leading-6" style={{ color: colors.textSecondary }}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}
