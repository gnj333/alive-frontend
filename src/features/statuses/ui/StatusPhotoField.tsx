import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Image, Text, View } from 'react-native';

import type { StatusImageUpload } from '../api';
import { getAccessToken } from '@/shared/api/session';
import { env } from '@/shared/config/env';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';

type StatusPhotoFieldProps = {
  currentUrl?: string | undefined;
  selected: StatusImageUpload | null;
  removed: boolean;
  onChange: (image: StatusImageUpload | null) => void;
  onRemoveCurrent: () => void;
};

export function StatusPhotoField({ currentUrl, selected, removed, onChange, onRemoveCurrent }: StatusPhotoFieldProps) {
  const [error, setError] = useState<string | null>(null);
  const { colors } = useTheme();
  const shownCurrentUrl = !selected && !removed ? currentUrl : undefined;
  const source = selected
    ? { uri: selected.uri }
    : shownCurrentUrl
      ? { uri: `${env.EXPO_PUBLIC_API_URL}${shownCurrentUrl}`, headers: { Authorization: `Bearer ${getAccessToken() ?? ''}` } }
      : null;

  const pick = async () => {
    setError(null);
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
    const asset = result.assets?.[0];
    if (result.canceled || !asset) return;
    const type = asset.mimeType ?? 'image/jpeg';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) {
      setError('Выберите JPEG, PNG или WebP');
      return;
    }
    if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
      setError('Фото должно быть не больше 5 МБ');
      return;
    }
    const name = asset.fileName ?? `status-${Date.now()}.${type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg'}`;
    onChange(asset.file ? { uri: asset.uri, name, type, file: asset.file } : { uri: asset.uri, name, type });
  };
  const remove = () => selected ? onChange(null) : onRemoveCurrent();

  return (
    <View className="gap-3">
      <Text className="text-sm font-bold" style={{ color: colors.textPrimary }}>Фото</Text>
      {source ? <Image className="h-56 w-full rounded-3xl" resizeMode="cover" source={source} /> : null}
      <Button title={source ? 'Заменить фото' : 'Добавить фото'} variant="secondary" onPress={pick} />
      {source ? <Button title="Убрать фото" variant="secondary" onPress={remove} /> : null}
      {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}
    </View>
  );
}
