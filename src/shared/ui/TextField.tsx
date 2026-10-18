import { useState } from 'react';
import type { TextInputProps } from 'react-native';
import { Text, TextInput, View } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radius, typography } from '@/shared/theme/tokens';

type TextFieldProps = TextInputProps & { label: string; error?: string | undefined };

export function TextField({ label, error, ...inputProps }: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View className="gap-2">
      <Text style={{ color: colors.textSecondary, ...typography.bodySmall, fontWeight: '500' }}>{label}</Text>
      <TextInput
        autoCapitalize="none"
        className={`px-4 ${inputProps.multiline ? 'min-h-14 py-3' : 'h-13 py-2'}`}
        textAlignVertical={inputProps.multiline ? 'top' : 'center'}
        placeholderTextColor={colors.textTertiary}
        style={{
          backgroundColor: focused ? colors.violetSubtle : colors.surfaceSecondary,
          borderWidth: error || focused ? 1 : 0,
          borderRadius: radius.sm,
          borderColor: error ? colors.danger : colors.accent,
          color: colors.textPrimary,
          ...typography.body,
        }}
        {...inputProps}
        onFocus={(event) => { setFocused(true); inputProps.onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); inputProps.onBlur?.(event); }}
      />
      {error ? <Text className="text-sm" style={{ color: colors.danger }}>{error}</Text> : null}
    </View>
  );
}
