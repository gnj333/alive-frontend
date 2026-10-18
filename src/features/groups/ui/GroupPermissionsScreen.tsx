import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Switch, Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import {
  $groupDetailsError,
  $groupPermissionsSubmitError,
  $isGroupLoading,
  $isGroupPermissionsUpdating,
  $selectedGroup,
  $updatedPermissionsGroupId,
  groupPermissionsUpdateRequested,
  groupPrivacyOpened,
} from '../model';
import { groupPermissionsSchema, type GroupPermissionsForm } from '../schema';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { GroupScreenHeader } from './GroupScreenHeader';

type GroupPermissionsScreenProps = { groupId: string };
type PermissionName = keyof GroupPermissionsForm;

const permissionOptions: { name: PermissionName; title: string; description: string }[] = [
  { name: 'showStatus', title: 'Статус', description: 'Текущий статус и публикации' },
  { name: 'showLocation', title: 'Местоположение', description: 'Последняя доступная геопозиция' },
  { name: 'showActivity', title: 'Активность', description: 'Когда вы были активны' },
  { name: 'showBattery', title: 'Уровень заряда', description: 'Актуальный заряд устройства' },
];

export function GroupPermissionsScreen({ groupId }: GroupPermissionsScreenProps) {
  const [group, loading, detailsError, submitError, updating, updatedGroupId, load, updatePermissions] = useUnit([
    $selectedGroup,
    $isGroupLoading,
    $groupDetailsError,
    $groupPermissionsSubmitError,
    $isGroupPermissionsUpdating,
    $updatedPermissionsGroupId,
    groupPrivacyOpened,
    groupPermissionsUpdateRequested,
  ]);
  const { colors } = useTheme();
  const router = useRouter();
  const { control, handleSubmit, reset } = useForm<GroupPermissionsForm>({
    resolver: zodResolver(groupPermissionsSchema),
    defaultValues: {
      showStatus: false,
      showLocation: false,
      showActivity: false,
      showBattery: false,
    },
  });

  useEffect(() => { load(groupId); }, [groupId, load]);
  useEffect(() => { if (group) reset(group.permissions); }, [group, reset]);
  useEffect(() => {
    if (updatedGroupId === groupId) router.replace('/groups');
  }, [groupId, router, updatedGroupId]);

  const retry = () => load(groupId);
  const submit = (permissions: GroupPermissionsForm) => updatePermissions({ groupId, ...permissions });

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-7 pb-5">
        <GroupScreenHeader
          title="Приватность"
          subtitle={group ? `Настройки для группы «${group.name}» применяются ко всем её участникам.` : undefined}
        />
        {loading ? <LoadingState message="Загружаем настройки..." /> : null}
        {detailsError && !loading ? <ErrorState message={detailsError} onRetry={retry} /> : null}
        {group && !loading ? (
          <View className="gap-5">
            <Card>
              <View className="gap-1">
                {permissionOptions.map((option, index) => (
                  <Controller
                    key={option.name}
                    control={control}
                    name={option.name}
                    render={({ field }) => (
                      <View
                        className="min-h-20 flex-row items-center justify-between gap-4 py-3"
                        style={{ borderColor: colors.border, borderTopWidth: index > 0 ? 1 : 0 }}
                      >
                        <View className="min-w-0 flex-1">
                          <Text className="text-base font-bold" style={{ color: colors.textPrimary }}>{option.title}</Text>
                          <Text className="mt-1 leading-5" style={{ color: colors.textSecondary }}>{option.description}</Text>
                        </View>
                        <Switch
                          accessibilityLabel={`Разрешить группе видеть: ${option.title}`}
                          disabled={updating}
                          onValueChange={field.onChange}
                          thumbColor={field.value ? colors.onAccent : colors.surfaceElevated}
                          trackColor={{ false: colors.borderStrong, true: colors.accent }}
                          value={field.value}
                        />
                      </View>
                    )}
                  />
                ))}
              </View>
            </Card>
            {submitError ? <Text style={{ color: colors.danger }}>{submitError}</Text> : null}
            <Button title="Сохранить настройки" loading={updating} onPress={handleSubmit(submit)} />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
