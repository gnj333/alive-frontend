import { useCallback, useEffect } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';
import { $currentUser } from '@/features/auth/model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { $sos, sosOpened, sosSendRequested, sosSentHandled } from '../sosModel';
import { SosHoldButton } from './SosHoldButton';

export function SosScreen() {
  const [user, state, load, send, handled] = useUnit([$currentUser, $sos, sosOpened, sosSendRequested, sosSentHandled]);
  const { colors } = useTheme();
  const router = useRouter();
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useEffect(() => { if (state.sentId) { const id = state.sentId; handled(); router.push(`/sos/${id}`); } }, [state.sentId, handled, router]);
  const items = state.userId === user?.id ? state.items : [];
  return <Screen scroll><View className="w-full max-w-3xl self-center gap-5 pb-8">
    <Button title="← Профиль" variant="secondary" onPress={() => router.canGoBack() ? router.back() : router.replace('/profile')} />
    <Text className="text-3xl font-black" style={{ color: colors.textPrimary }}>Экстренный SOS</Text>
    <Text style={{ color: colors.textSecondary }}>Близкие из ваших групп «Семья» получат уведомление. Если есть опубликованная точка, они увидят её время и положение. При непосредственной опасности звоните в экстренные службы.</Text>
    <Card><SosHoldButton disabled={state.busy} onSend={send} />
      {state.busy ? <LoadingState message="Отправляем SOS…" /> : null}
      {state.actionError ? <Text style={{ color: colors.danger }}>{state.actionError}</Text> : null}
    </Card>
    <Text className="text-xl font-bold" style={{ color: colors.textPrimary }}>События SOS</Text>
    {state.loading && !items.length ? <LoadingState message="Загружаем события…" /> : null}
    {state.error ? <ErrorState message={state.error} onRetry={load} /> : null}
    {!state.loading && !state.error && !items.length ? <EmptyState title="Пока нет событий" description="Отправленные и полученные SOS будут здесь." /> : null}
    {items.map((item) => <Card key={item.id}><View className="gap-2">
      <Text className="text-lg font-bold" style={{ color: colors.textPrimary }}>{item.owner.id === user?.id ? 'Ваш SOS' : `SOS · ${item.owner.displayName || item.owner.login}`}</Text>
      <Text style={{ color: colors.textSecondary }}>{item.state === 'active' ? 'Нужна помощь' : item.state === 'resolved' ? 'Завершён' : 'Отменён'} · {new Date(item.createdAt).toLocaleString()}</Text>
      <Button title="Открыть событие" variant="secondary" onPress={() => router.push(`/sos/${item.id}`)} />
    </View></Card>)}
  </View></Screen>;
}
