import { Text, View } from 'react-native';
import { useTheme } from '@/shared/theme/ThemeProvider';
type Props = { latitude: number; longitude: number; name: string };
export function SosMapCanvas({ latitude, longitude, name }: Props) {
  const { colors } = useTheme();
  return <View className="flex-1 items-center justify-center p-6"><Text style={{ color: colors.textPrimary }}>{name}</Text>
    <Text style={{ color: colors.textSecondary }}>{latitude.toFixed(5)}, {longitude.toFixed(5)}</Text>
    <Text style={{ color: colors.textSecondary }}>Карта доступна в приложении для iOS и Android.</Text>
  </View>;
}
