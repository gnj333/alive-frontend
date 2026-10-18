import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import {
  $commentCreateError,
  $isCommentCreating,
  $lastCreatedComment,
  commentCreateRequested,
} from '../model';
import { commentFormSchema, type CommentForm } from '../schema';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { TextField } from '@/shared/ui/TextField';

type CommentComposerProps = { statusId: string; disabled?: boolean };

export function CommentComposer({ statusId, disabled = false }: CommentComposerProps) {
  const [creating, createError, lastCreated, create] = useUnit([
    $isCommentCreating,
    $commentCreateError,
    $lastCreatedComment,
    commentCreateRequested,
  ]);
  const { colors } = useTheme();
  const { control, handleSubmit, reset, watch } = useForm<CommentForm>({
    resolver: zodResolver(commentFormSchema),
    defaultValues: { text: '' },
  });
  const text = watch('text');

  useEffect(() => {
    if (lastCreated?.statusId === statusId) reset({ text: '' });
  }, [lastCreated, reset, statusId]);

  return (
    <Card>
      <Text className="text-lg font-black" style={{ color: colors.textPrimary }}>Добавить комментарий</Text>
      <View className="mt-4 gap-4">
        <Controller
          control={control}
          name="text"
          render={({ field: { onBlur, onChange, value }, fieldState: { error } }) => (
            <TextField
              label="Сообщение"
              placeholder="Поддержите или ответьте..."
              autoCapitalize="sentences"
              multiline
              maxLength={1000}
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={error?.message}
              editable={!creating && !disabled}
            />
          )}
        />
        {createError?.id === statusId ? <Text style={{ color: colors.danger }}>{createError.message}</Text> : null}
        <Button
          title="Отправить"
          loading={creating}
          disabled={disabled || text.trim().length === 0}
          onPress={handleSubmit((form) => create({ statusId, text: form.text }))}
        />
      </View>
    </Card>
  );
}
