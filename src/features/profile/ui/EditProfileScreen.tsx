import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { editProfileSchema, type EditProfileForm } from '../schema';
import {
  $isAvatarUploading, $isProfileSubmitting, $myProfile, $profileSaved, $profileSubmitError,
  avatarUploadRequested, myProfileOpened, profileUpdateRequested,
} from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';
import { TextField } from '@/shared/ui/TextField';

const emptyToNull = (value: string) => value.trim() || null;

export function EditProfileScreen() {
  const [profile, load, submit, upload, isSubmitting, isUploading, submitError, saved] = useUnit([
    $myProfile, myProfileOpened, profileUpdateRequested, avatarUploadRequested, $isProfileSubmitting,
    $isAvatarUploading, $profileSubmitError, $profileSaved,
  ]);
  const { colors } = useTheme();
  const router = useRouter();
  const { control, handleSubmit, reset } = useForm<EditProfileForm>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: { displayName: '', bio: '', mood: '' },
  });

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (profile) reset({ displayName: profile.displayName ?? '', bio: profile.bio ?? '', mood: profile.mood ?? '' });
  }, [profile, reset]);
  useEffect(() => { if (saved) router.back(); }, [router, saved]);

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.85,
    });
    const asset = result.assets?.[0];
    if (result.canceled || !asset) return;
    const name = asset.fileName ?? `avatar-${Date.now()}.jpg`;
    const type = asset.mimeType ?? 'image/jpeg';
    upload(asset.file ? { uri: asset.uri, name, type, file: asset.file } : { uri: asset.uri, name, type });
  };
  const onSubmit = (form: EditProfileForm) => submit({
    displayName: emptyToNull(form.displayName), bio: emptyToNull(form.bio), mood: emptyToNull(form.mood),
  });

  return (
    <Screen scroll>
      <Text className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.accent }}>Профиль</Text>
      <Text className="mt-2 text-4xl font-black" style={{ color: colors.textPrimary }}>Расскажите о себе</Text>
      <View className="mt-7 items-center gap-3">
        <Avatar name={profile?.displayName ?? profile?.login ?? '?'} uri={profile?.avatarUrl ?? undefined} size={104} />
        <Button title="Выбрать аватар" variant="secondary" loading={isUploading} onPress={pickAvatar} />
      </View>
      <View className="mt-8 gap-5">
        <Controller control={control} name="displayName" render={({ field, fieldState }) => (
          <TextField label="Имя" placeholder="Как вас называть" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} maxLength={80} />
        )} />
        <Controller control={control} name="mood" render={({ field, fieldState }) => (
          <TextField label="Настроение" placeholder="Например, спокойно и хорошо" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} maxLength={80} />
        )} />
        <Controller control={control} name="bio" render={({ field, fieldState }) => (
          <TextField label="О себе" placeholder="Пара слов для близких" value={field.value} onBlur={field.onBlur} onChangeText={field.onChange} error={fieldState.error?.message} multiline numberOfLines={5} textAlignVertical="top" maxLength={500} />
        )} />
        {submitError ? <Text style={{ color: colors.danger }}>{submitError}</Text> : null}
        <Button title="Сохранить" loading={isSubmitting} onPress={handleSubmit(onSubmit)} />
        <Button title="Отмена" variant="secondary" disabled={isSubmitting || isUploading} onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
