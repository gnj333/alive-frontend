import type { TextInputProps } from 'react-native';
import { Text, TextInput, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';

type TextFieldProps = TextInputProps & { label: string; error?: string | undefined };

export function TextField({ label, error, ...inputProps }: TextFieldProps) {
  const { colors } = useTheme();
  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold" style={{ color: colors.textSecondary }}>{label}</Text>
      <TextInput
        autoCapitalize="none"
        className="min-h-13 rounded-2xl border px-4 py-3 text-base"
        placeholderTextColor={colors.textMuted}
        style={{
          backgroundColor: colors.surface,
          borderColor: error ? colors.danger : colors.borderStrong,
          color: colors.textPrimary,
        }}
        {...inputProps}
      />
      {error ? <Text className="text-sm" style={{ color: colors.danger }}>{error}</Text> : null}
    </View>
  );
}
