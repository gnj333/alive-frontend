import { useLocalSearchParams } from 'expo-router';

import { GroupPermissionsScreen } from '@/features/groups/ui/GroupPermissionsScreen';

export default function GroupPrivacyRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GroupPermissionsScreen groupId={id} />;
}
