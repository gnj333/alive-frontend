import { Pressable, Text, View } from 'react-native';

import type { StatusActivityType } from '../api';
import { activityLabels, activityTypes } from '../statusOptions';
import { useTheme } from '@/shared/theme/ThemeProvider';

type ActivityTypeSelectorProps = {
  value: StatusActivityType | null;
  onChange: (value: StatusActivityType | null) => void;
};

export function ActivityTypeSelector({ value, onChange }: ActivityTypeSelectorProps) {
  const { colors } = useTheme();
  return (
    <View className="gap-3">
      <Text className="text-sm font-bold" style={{ color: colors.textPrimary }}>Чем вы заняты?</Text>
      <View className="flex-row flex-wrap gap-2">
        {activityTypes.map((activity) => {
          const selected = value === activity;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              className="min-h-11 justify-center rounded-2xl border px-4"
              key={activity}
              onPress={() => onChange(selected ? null : activity)}
              style={{ backgroundColor: selected ? colors.accent : colors.surface, borderColor: selected ? colors.accent : colors.borderStrong }}
            >
              <Text className="font-semibold" style={{ color: selected ? colors.onAccent : colors.textPrimary }}>{activityLabels[activity]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
