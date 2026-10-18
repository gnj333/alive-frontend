import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, Text, View } from 'react-native';

import type { Status } from '../api';
import { authenticatedFetch } from '@/shared/api/client';
import { getAccessToken } from '@/shared/api/session';
import { env } from '@/shared/config/env';
import { useTheme } from '@/shared/theme/ThemeProvider';

type ProtectedStatusImageProps = { image: NonNullable<Status['image']> };

export function ProtectedStatusImage({ image }: ProtectedStatusImageProps) {
  const [webUri, setWebUri] = useState<string | null>(null);
  const [webError, setWebError] = useState(false);
  const { colors } = useTheme();
  const uri = `${env.EXPO_PUBLIC_API_URL}${image.url}`;

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let objectUrl: string | null = null;
    let active = true;
    setWebUri(null);
    setWebError(false);
    void authenticatedFetch(new Request(uri))
      .then(async (response) => {
        if (!response.ok) throw new Error('Status image request failed');
        objectUrl = URL.createObjectURL(await response.blob());
        if (active) setWebUri(objectUrl);
      })
      .catch(() => { if (active) setWebError(true); });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [uri]);

  if (Platform.OS === 'web' && !webUri) {
    return (
      <View className="h-56 w-full items-center justify-center rounded-3xl" style={{ backgroundColor: colors.surfaceElevated }}>
        {webError
          ? <Text style={{ color: colors.textMuted }}>Не удалось загрузить фото</Text>
          : <ActivityIndicator color={colors.accent} />}
      </View>
    );
  }

  return (
    <Image
      accessibilityLabel="Фото статуса"
      className="h-56 w-full rounded-3xl"
      resizeMode="cover"
      source={Platform.OS === 'web'
        ? { uri: webUri ?? '' }
        : { uri, headers: { Authorization: `Bearer ${getAccessToken() ?? ''}` } }}
    />
  );
}
