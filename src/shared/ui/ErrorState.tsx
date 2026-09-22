import { Text, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from './Button';

type ErrorStateProps = { message: string; onRetry?: () => void };

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { colors } = useTheme();
  return (
    <View className="items-center gap-4 py-8">
      <Text className="text-center text-base" style={{ color: colors.danger }}>{message}</Text>
      {onRetry ? <Button title="Повторить" onPress={onRetry} variant="secondary" /> : null}
    </View>
  );
}
