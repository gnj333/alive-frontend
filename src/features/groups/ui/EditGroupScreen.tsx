import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { groupKindLabels } from '../groupKinds';
import {
  $groupDetailsError,
  $groupSubmitError,
  $isGroupDeleting,
  $isGroupLoading,
  $isGroupRenaming,
  $deletedGroupId,
  $renamedGroupId,
  $selectedGroup,
  groupDeleteRequested,
  groupEditOpened,
  groupRenameRequested,
} from '../model';
import { renameGroupSchema, type RenameGroupForm } from '../schema';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';
import { GroupScreenHeader } from './GroupScreenHeader';

type EditGroupScreenProps = { groupId: string };

export function EditGroupScreen({ groupId }: EditGroupScreenProps) {
  const [group, loading, detailsError, submitError, renaming, deleting, renamed, deleted, load, rename, remove] = useUnit([
    $selectedGroup, $isGroupLoading, $groupDetailsError, $groupSubmitError, $isGroupRenaming,
    $isGroupDeleting, $renamedGroupId, $deletedGroupId, groupEditOpened, groupRenameRequested, groupDeleteRequested,
  ]);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { colors } = useTheme();
  const router = useRouter();
  const { control, handleSubmit, reset } = useForm<RenameGroupForm>({
    resolver: zodResolver(renameGroupSchema),
    defaultValues: { name: '' },
  });

  useEffect(() => { load(groupId); }, [groupId, load]);
  useEffect(() => { if (group) reset({ name: group.name }); }, [group, reset]);
  useEffect(() => {
    if (renamed === groupId || deleted === groupId) router.replace('/groups');
  }, [deleted, groupId, renamed, router]);
  useEffect(() => { setConfirmingDelete(false); }, [groupId]);

  const retry = () => load(groupId);
  const submitRename = ({ name }: RenameGroupForm) => rename({ groupId, name });

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-7 pb-5">
        <GroupScreenHeader title="Редактировать" />
        {loading ? <LoadingState message="Загружаем группу..." /> : null}
        {detailsError && !loading ? <ErrorState message={detailsError} onRetry={retry} /> : null}
        {group && !loading ? (
          <View className="gap-7">
            <Text className="text-sm font-bold uppercase tracking-widest" style={{ color: colors.accent }}>{groupKindLabels[group.kind]}</Text>
            <View className="gap-5">
              <Controller control={control} name="name" render={({ field, fieldState }) => (
                <TextField label="Название" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} maxLength={80} />
              )} />
              {submitError ? <Text style={{ color: colors.danger }}>{submitError}</Text> : null}
              <Button title="Сохранить название" loading={renaming} disabled={deleting} onPress={handleSubmit(submitRename)} />
            </View>
            <View className="gap-3">
              {!confirmingDelete ? (
                <Button title="Удалить группу" variant="danger" disabled={renaming} onPress={() => setConfirmingDelete(true)} />
              ) : (
                <Card>
                  <Text className="text-lg font-bold" style={{ color: colors.danger }}>Точно удалить группу?</Text>
                  <Text className="mt-2 leading-5" style={{ color: colors.textSecondary }}>Группа и список её участников будут удалены. Это действие нельзя отменить.</Text>
                  <View className="mt-5 gap-2">
                    <Button title="Да, удалить навсегда" variant="danger" loading={deleting} onPress={() => remove({ groupId })} />
                    <Button title="Не удалять" variant="secondary" disabled={deleting} onPress={() => setConfirmingDelete(false)} />
                  </View>
                </Card>
              )}
            </View>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
