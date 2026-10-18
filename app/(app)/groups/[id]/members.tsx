import { useLocalSearchParams } from 'expo-router';

import { GroupMembersScreen } from '@/features/groups/ui/GroupMembersScreen';

export default function GroupMembersRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GroupMembersScreen groupId={id} />;
}
