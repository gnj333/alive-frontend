import { useLocalSearchParams } from 'expo-router';

import { UserProfileScreen } from '@/features/profile/ui/UserProfileScreen';

export default function UserProfileRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <UserProfileScreen userId={id} />;
}
