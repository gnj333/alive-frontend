import { useUnit } from 'effector-react';
import { Platform, Text, View } from 'react-native';

import { $currentUser } from '@/features/auth/model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { $locationBusy, $locationState, locationModeRequested, locationOpened, openLocationSystemSettings } from '../model';
import type { SharingMode } from '../api';

const modes: { mode: SharingMode; title: string; detail: string }[] = [
  { mode: 'off', title: 'Выключено', detail: 'Точка удаляется с сервера и больше не показывается близким.' },
  { mode: 'foreground', title: 'Только при использовании', detail: 'Обновляется, пока приложение открыто.' },
  { mode: 'always', title: 'Всегда, в том числе в фоне', detail: 'Нужно отдельное разрешение устройства. Расход заряда может увеличиться.' },
];

export function LocationSettings() {
  const [user, state, busy, choose, retry] = useUnit([
    $currentUser, $locationState, $locationBusy, locationModeRequested, locationOpened,
  ]);
  const { colors } = useTheme();
  const mode = state.userId === user?.id ? state.sharing?.mode ?? 'off' : 'off';
  const own = state.locations.find((item) => item.userId === user?.id);

  return <Card>
    <Text className="text-lg font-bold" style={{ color: colors.textPrimary }}>Местоположение</Text>
    <Text className="mt-2 mb-4" style={{ color: colors.textSecondary }}>
      Координаты видят только друзья из групп с разрешением. Выберите, когда их обновлять.
    </Text>
    {state.loading && !state.loaded ? <Text style={{ color: colors.textSecondary }}>Проверяем настройку…</Text> : null}
    <View className="gap-3">
      {modes.map((option) => <View key={option.mode}>
        <Button title={`${mode === option.mode ? '● ' : ''}${option.title}`}
          variant={mode === option.mode ? 'primary' : 'secondary'}
          disabled={!state.loaded || busy || state.loading || mode === option.mode || (Platform.OS === 'web' && option.mode === 'always')}
          onPress={() => choose(option.mode)} />
        <Text className="mt-1 px-1 text-sm" style={{ color: colors.textSecondary }}>{option.detail}</Text>
      </View>)}
    </View>
    {busy ? <Text className="mt-4" style={{ color: colors.textSecondary }}>Изменяем настройку…</Text> : null}
    {own ? <Text className="mt-4" style={{ color: colors.textSecondary }}>Последнее обновление: {new Date(own.updatedAt).toLocaleString()}</Text> : null}
    {state.error ? <View className="mt-4 gap-2"><Text style={{ color: colors.danger }}>{state.error}</Text>
      <Button title="Повторить проверку" variant="secondary" onPress={retry} />
      {Platform.OS !== 'web' && state.error.toLowerCase().includes('разреш') ? <Button title="Открыть настройки устройства" variant="secondary" onPress={openLocationSystemSettings} /> : null}
    </View> : null}
    <Text className="mt-4 text-sm" style={{ color: colors.textSecondary }}>
      Фоновый режим не гарантирует новых точек после принудительного закрытия приложения, при энергосбережении, отсутствии сети или выключенной геолокации.
    </Text>
  </Card>;
}
