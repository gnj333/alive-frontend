import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import {
  $health,
  $healthError,
  $isHealthLoading,
  healthCheckRequested,
} from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export function HealthStatus() {
  const [health, error, isLoading, checkHealth] = useUnit([
    $health,
    $healthError,
    $isHealthLoading,
    healthCheckRequested,
  ]);
  const { colors } = useTheme();

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return (
    <View className="mt-8">
      <Card>
      <Text className="text-xs font-semibold uppercase tracking-widest" style={{ color: colors.accent }}>
        Соединение
      </Text>
      <Text className="mt-2 text-base" style={{ color: colors.textPrimary }}>
        {isLoading && 'Проверяем API...'}
        {!isLoading && health && 'API и PostgreSQL доступны'}
        {!isLoading && error}
      </Text>
      {!isLoading && error ? (
        <View className="mt-4 self-start"><Button title="Повторить" onPress={checkHealth} /></View>
      ) : null}
      </Card>
    </View>
  );
}
