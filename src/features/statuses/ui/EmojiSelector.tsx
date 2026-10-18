import { Pressable, Text, View } from 'react-native';

import { statusEmojis } from '../statusOptions';
import { useTheme } from '@/shared/theme/ThemeProvider';

type EmojiSelectorProps = { value: string; onChange: (value: string) => void };

export function EmojiSelector({ value, onChange }: EmojiSelectorProps) {
  const { colors } = useTheme();
  return (
    <View className="gap-3">
      <Text className="text-sm font-bold" style={{ color: colors.textPrimary }}>Быстрая эмоция</Text>
      <View className="flex-row flex-wrap gap-2">
        {statusEmojis.map((emoji) => {
          const selected = value === emoji;
          return (
            <Pressable
              accessibilityLabel={`Выбрать ${emoji}`}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              className="h-12 w-12 items-center justify-center rounded-2xl border"
              key={emoji}
              onPress={() => onChange(selected ? '' : emoji)}
              style={{ backgroundColor: selected ? colors.accent : colors.surface, borderColor: selected ? colors.accent : colors.borderStrong }}
            >
              <Text className="text-2xl">{emoji}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
