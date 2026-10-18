import { useLocalSearchParams } from 'expo-router';
import { SosDetailScreen } from '@/features/safety/ui/SosDetailScreen';
export default function SosDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SosDetailScreen id={id ?? ''} />;
}
