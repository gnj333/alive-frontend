import { useLocalSearchParams } from 'expo-router';

import { StatusEditorScreen } from '@/features/statuses/ui/StatusEditorScreen';

export default function EditStatusRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <StatusEditorScreen statusId={id} />;
}
