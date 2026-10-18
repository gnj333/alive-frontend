import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useUnit } from 'effector-react';

import { $isMyStatusesLoading, $myStatuses, $myStatusesError, myStatusesOpened } from '../model';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { StatusCard } from './StatusCard';
import { StatusScreenHeader } from './StatusScreenHeader';

export function MyStatusesScreen() {
  const [statuses, loading, error, load] = useUnit([$myStatuses, $isMyStatusesLoading, $myStatusesError, myStatusesOpened]);
  const router = useRouter();
  useEffect(() => { load(); }, [load]);

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-7 pb-8">
        <StatusScreenHeader title="Мои статусы" subtitle="Здесь можно открыть, изменить или удалить свои публикации." fallback="/create-status" />
        <Button title="Создать статус" onPress={() => router.push('/create-status')} />
        {loading ? <LoadingState message="Загружаем статусы..." /> : null}
        {error && !loading ? <ErrorState message={error} onRetry={load} /> : null}
        {!loading && !error && statuses.length === 0 ? <EmptyState title="Статусов пока нет" description="Расскажите близким, как вы и чем заняты." /> : null}
        {!loading && !error ? statuses.map((status) => (
          <StatusCard key={status.id} status={status} onPress={() => router.push(`/statuses/${status.id}`)} />
        )) : null}
      </View>
    </Screen>
  );
}
