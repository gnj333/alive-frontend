import { useLocalSearchParams } from 'expo-router';

import { ActivityScreen } from '@/features/activity/ui/ActivityScreen';

export default function UserActivityRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ActivityScreen userId={id} />;
}
