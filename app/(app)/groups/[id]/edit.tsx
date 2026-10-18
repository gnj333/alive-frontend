import { useLocalSearchParams } from 'expo-router';

import { EditGroupScreen } from '@/features/groups/ui/EditGroupScreen';

export default function EditGroupRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditGroupScreen groupId={id} />;
}
