import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $groups, $groupsError, $isGroupsLoading, groupsOpened } from '@/features/groups/model';
import type { StatusImageUpload } from '../api';
import {
  $createdStatusId,
  $isStatusCreating,
  $isStatusLoading,
  $isStatusUpdating,
  $selectedStatus,
  $statusDetailsError,
  $statusSubmitError,
  $updatedStatusId,
  statusCreateOpened,
  statusCreateRequested,
  statusEditOpened,
  statusUpdateRequested,
} from '../model';
import { statusFormSchema, type StatusForm } from '../schema';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';
import { ActivityTypeSelector } from './ActivityTypeSelector';
import { EmojiSelector } from './EmojiSelector';
import { StatusPhotoField } from './StatusPhotoField';
import { StatusScreenHeader } from './StatusScreenHeader';
import { StatusVisibilitySelector } from './StatusVisibilitySelector';

type StatusEditorScreenProps = { statusId?: string };
const emptyToNull = (value: string) => value.trim() || null;

export function StatusEditorScreen({ statusId }: StatusEditorScreenProps) {
  const editing = Boolean(statusId);
  const [groups, groupsLoading, groupsError, loadGroups, status, statusLoading, detailsError, submitError, creating, updating, createdId, updatedId, openCreate, openEdit, create, update] = useUnit([
    $groups, $isGroupsLoading, $groupsError, groupsOpened, $selectedStatus, $isStatusLoading, $statusDetailsError,
    $statusSubmitError, $isStatusCreating, $isStatusUpdating, $createdStatusId, $updatedStatusId,
    statusCreateOpened, statusEditOpened, statusCreateRequested, statusUpdateRequested,
  ]);
  const [image, setImage] = useState<StatusImageUpload | null>(null);
  const [removeCurrentImage, setRemoveCurrentImage] = useState(false);
  const { colors } = useTheme();
  const router = useRouter();
  const { control, handleSubmit, reset } = useForm<StatusForm>({
    resolver: zodResolver(statusFormSchema),
    defaultValues: { text: '', emoji: '', mood: '', activityType: null, visibilityGroupIds: [] },
  });

  useEffect(() => {
    loadGroups();
    if (statusId) openEdit(statusId); else openCreate();
  }, [loadGroups, openCreate, openEdit, statusId]);
  useEffect(() => {
    if (statusId && status?.id === statusId) {
      reset({
        text: status.text ?? '', emoji: status.emoji ?? '', mood: status.mood ?? '',
        activityType: status.activityType, visibilityGroupIds: status.visibilityGroupIds ?? [],
      });
      setImage(null);
      setRemoveCurrentImage(false);
    }
  }, [reset, status, statusId]);
  useEffect(() => {
    const completedId = createdId ?? updatedId;
    if (completedId) router.replace(`/statuses/${completedId}`);
  }, [createdId, router, updatedId]);

  const submit = (form: StatusForm) => {
    const metadata = {
      text: emptyToNull(form.text), emoji: emptyToNull(form.emoji), mood: emptyToNull(form.mood),
      activityType: form.activityType, visibilityGroupIds: form.visibilityGroupIds,
    };
    if (statusId) {
      update({
        statusId,
        ...metadata,
        imageAction: image ? 'replace' : removeCurrentImage ? 'remove' : 'retain',
        ...(image ? { image } : {}),
      });
    } else {
      create({ ...metadata, ...(image ? { image } : {}) });
    }
  };
  const retryDetails = () => { if (statusId) openEdit(statusId); };
  const unavailable = groupsLoading || (editing && statusLoading);

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-7 pb-8">
        {editing ? (
          <StatusScreenHeader title="Изменить статус" subtitle="Обновите состояние или круг близких, которые его увидят." />
        ) : (
          <View className="gap-3">
            <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>Новый pulse</Text>
            <Text className="text-4xl font-black" style={{ color: colors.textPrimary }}>Как вы сейчас?</Text>
            <Text className="leading-6" style={{ color: colors.textSecondary }}>Коротко дайте близким понять, что происходит.</Text>
            <Button title="Мои статусы" variant="secondary" onPress={() => router.push('/statuses')} />
          </View>
        )}
        {unavailable ? <LoadingState message={groupsLoading ? 'Загружаем группы...' : 'Загружаем статус...'} /> : null}
        {groupsError && !groupsLoading ? <ErrorState message={groupsError} onRetry={loadGroups} /> : null}
        {detailsError && !statusLoading ? <ErrorState message={detailsError} onRetry={retryDetails} /> : null}
        {!unavailable && !groupsError && (!editing || status) ? (
          <View className="gap-7">
            <Controller control={control} name="activityType" render={({ field }) => <ActivityTypeSelector value={field.value} onChange={field.onChange} />} />
            <Controller control={control} name="emoji" render={({ field }) => <EmojiSelector value={field.value} onChange={field.onChange} />} />
            <Controller control={control} name="text" render={({ field, fieldState }) => (
              <TextField label="Что происходит" placeholder="Например, еду домой" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} multiline numberOfLines={4} maxLength={1000} textAlignVertical="top" />
            )} />
            <Controller control={control} name="mood" render={({ field, fieldState }) => (
              <TextField label="Настроение" placeholder="Спокойно, радостно, устал(а)..." value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} maxLength={80} />
            )} />
            <StatusPhotoField
              currentUrl={status?.image?.url}
              selected={image}
              removed={removeCurrentImage}
              onChange={(next) => { setImage(next); if (next) setRemoveCurrentImage(false); }}
              onRemoveCurrent={() => setRemoveCurrentImage(true)}
            />
            <Controller control={control} name="visibilityGroupIds" render={({ field }) => (
              <StatusVisibilitySelector groups={groups} value={field.value} onChange={field.onChange} />
            )} />
            {submitError ? <Text style={{ color: colors.danger }}>{submitError}</Text> : null}
            <Button title={editing ? 'Сохранить статус' : 'Опубликовать статус'} loading={creating || updating} onPress={handleSubmit(submit)} />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
