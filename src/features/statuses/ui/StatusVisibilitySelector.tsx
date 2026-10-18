import { Pressable, Text, View } from 'react-native';

import type { Group } from '@/features/groups/api';
import { groupKindLabels } from '@/features/groups/groupKinds';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Card } from '@/shared/ui/Card';

type StatusVisibilitySelectorProps = {
  groups: Group[];
  value: string[];
  onChange: (value: string[]) => void;
};

export function StatusVisibilitySelector({ groups, value, onChange }: StatusVisibilitySelectorProps) {
  const { colors } = useTheme();
  const toggle = (group: Group) => {
    const selected = value.includes(group.id);
    if (!group.permissions.showStatus && !selected) return;
    onChange(selected ? value.filter((id) => id !== group.id) : [...value, group.id]);
  };

  return (
    <View className="gap-3">
      <View>
        <Text className="text-sm font-bold" style={{ color: colors.textPrimary }}>Кто увидит статус</Text>
        <Text className="mt-1 leading-5" style={{ color: colors.textSecondary }}>Без выбранных групп статус будет виден только вам.</Text>
      </View>
      {groups.length === 0 ? (
        <Card><Text style={{ color: colors.textSecondary }}>Сначала создайте группу и добавьте в неё близких.</Text></Card>
      ) : groups.map((group) => {
        const selected = value.includes(group.id);
        const unavailable = !group.permissions.showStatus;
        return (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected, disabled: unavailable && !selected }}
            className="min-h-16 flex-row items-center gap-4 rounded-2xl border px-4 py-3"
            key={group.id}
            onPress={() => toggle(group)}
            style={{ backgroundColor: selected ? colors.surfaceElevated : colors.surface, borderColor: selected ? colors.accent : colors.borderStrong, opacity: unavailable && !selected ? 0.55 : 1 }}
          >
            <View className="h-7 w-7 items-center justify-center rounded-full border" style={{ backgroundColor: selected ? colors.accent : 'transparent', borderColor: selected ? colors.accent : colors.borderStrong }}>
              <Text className="font-black" style={{ color: selected ? colors.onAccent : colors.textMuted }}>{selected ? '✓' : ''}</Text>
            </View>
            <View className="min-w-0 flex-1">
              <Text className="font-bold" style={{ color: colors.textPrimary }}>{group.name}</Text>
              <Text className="mt-1 text-sm" style={{ color: unavailable ? colors.warning : colors.textSecondary }}>
                {unavailable ? 'Показ статусов выключен в приватности' : `${groupKindLabels[group.kind]} · ${group.memberCount} участн.`}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
