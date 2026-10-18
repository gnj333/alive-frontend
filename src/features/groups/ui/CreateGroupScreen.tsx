import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { groupKindLabels } from '../groupKinds';
import {
  $createdGroupId,
  $groupSubmitError,
  $isGroupCreating,
  createGroupOpened,
  groupCreateRequested,
} from '../model';
import { groupFormSchema, type GroupForm } from '../schema';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';
import { GroupScreenHeader } from './GroupScreenHeader';
import { GroupTypeSelector } from './GroupTypeSelector';

export function CreateGroupScreen() {
  const [open, submit, submitting, submitError, createdGroupId] = useUnit([
    createGroupOpened, groupCreateRequested, $isGroupCreating, $groupSubmitError, $createdGroupId,
  ]);
  const { colors } = useTheme();
  const router = useRouter();
  const { control, handleSubmit, setValue, watch } = useForm<GroupForm>({
    resolver: zodResolver(groupFormSchema),
    defaultValues: { kind: 'family', name: groupKindLabels.family },
  });
  const kind = watch('kind');

  useEffect(() => { open(); }, [open]);
  useEffect(() => {
    if (createdGroupId) router.replace(`/groups/${createdGroupId}/members`);
  }, [createdGroupId, router]);

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-7 pb-5">
        <GroupScreenHeader title="Новая группа" subtitle="Выберите тип, затем при желании измените название." />
        <View className="gap-5">
          <Controller control={control} name="kind" render={({ field }) => (
            <GroupTypeSelector
              value={kind}
              onChange={(nextKind) => {
                field.onChange(nextKind);
                setValue('name', groupKindLabels[nextKind], { shouldValidate: true });
              }}
            />
          )} />
          <Controller control={control} name="name" render={({ field, fieldState }) => (
            <TextField label="Название" placeholder="Название группы" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} maxLength={80} />
          )} />
          {submitError ? <Text style={{ color: colors.danger }}>{submitError}</Text> : null}
          <Button title="Создать группу" loading={submitting} onPress={handleSubmit(submit)} />
          <Button title="Отмена" variant="secondary" disabled={submitting} onPress={() => router.back()} />
        </View>
      </View>
    </Screen>
  );
}
