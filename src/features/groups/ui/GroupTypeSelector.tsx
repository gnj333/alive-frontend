import { Pressable, Text, View } from 'react-native';

import type { GroupKind } from '../api';
import { groupKindLabels, groupKinds } from '../groupKinds';
import { useTheme } from '@/shared/theme/ThemeProvider';

type GroupTypeSelectorProps = {
  value: GroupKind;
  onChange: (kind: GroupKind) => void;
};

export function GroupTypeSelector({ value, onChange }: GroupTypeSelectorProps) {
  const { colors } = useTheme();

  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold" style={{ color: colors.textSecondary }}>Тип группы</Text>
      <View className="flex-row flex-wrap gap-2">
        {groupKinds.map((kind) => {
          const selected = value === kind;
          return (
            <Pressable
              key={kind}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              className="min-h-12 justify-center rounded-2xl border px-4 py-3 active:opacity-80"
              onPress={() => onChange(kind)}
              style={{
                backgroundColor: selected ? colors.accent : colors.surface,
                borderColor: selected ? colors.accent : colors.borderStrong,
              }}
            >
              <Text className="font-bold" style={{ color: selected ? colors.onAccent : colors.textPrimary }}>{groupKindLabels[kind]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
