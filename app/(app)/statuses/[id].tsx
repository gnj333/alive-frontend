import { useLocalSearchParams } from 'expo-router';

import { StatusDetailsScreen } from '@/features/statuses/ui/StatusDetailsScreen';

export default function StatusDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <StatusDetailsScreen statusId={id} />;
}
