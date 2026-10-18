import { Text, View } from 'react-native';

import type { Group } from '../api';
import { groupKindLabels } from '../groupKinds';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

type GroupCardProps = {
  group: Group;
  onOpenMembers: () => void;
  onOpenPrivacy: () => void;
  onEdit: () => void;
  onOpenFamily: () => void;
};

export function GroupCard({ group, onOpenMembers, onOpenPrivacy, onEdit, onOpenFamily }: GroupCardProps) {
  const { colors } = useTheme();

  return (
    <Card>
      <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>{groupKindLabels[group.kind]}</Text>
       <Text className="mt-2 text-2xl font-bold" style={{ color: colors.textPrimary }}>{group.name}</Text>
      <Text className="mt-1" style={{ color: colors.textSecondary }}>Участников: {group.memberCount}</Text>
      <View className="mt-5 gap-2">
        {group.kind === 'family' ? <Button title="Состояние семьи" onPress={onOpenFamily} /> : null}
        <Button title="Участники" onPress={onOpenMembers} />
        <Button title="Приватность" variant="secondary" onPress={onOpenPrivacy} />
        <Button title="Редактировать" variant="secondary" onPress={onEdit} />
      </View>
    </Card>
  );
}
