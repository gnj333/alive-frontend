import { useLocalSearchParams } from 'expo-router';
import { SafeWalkDetailScreen } from '@/features/safety/ui/SafeWalkDetailScreen';
export default function SafeWalkDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SafeWalkDetailScreen id={id ?? ''} />;
}
