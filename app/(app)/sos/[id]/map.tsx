import { useLocalSearchParams } from 'expo-router';
import { SosMapScreen } from '@/features/safety/ui/SosMapScreen';
export default function SosMapRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SosMapScreen id={id ?? ''} />;
}
