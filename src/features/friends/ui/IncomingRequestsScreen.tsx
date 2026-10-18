import { useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $incomingError, $incomingRequests, $isIncomingLoading, $socialActionError, incomingOpened } from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { RelationshipActions } from './RelationshipActions';
import { SocialScreenHeader } from './SocialScreenHeader';
import { SocialUserRow } from './SocialUserRow';

export function IncomingRequestsScreen() {
  const [requests, isLoading, error, actionError, load] = useUnit([
    $incomingRequests, $isIncomingLoading, $incomingError, $socialActionError, incomingOpened,
  ]);
  const router = useRouter();
  const { colors } = useTheme();
  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-6">
        <SocialScreenHeader title="Входящие" subtitle="Заявки от людей, которые хотят добавить вас в друзья." />
        {actionError ? <Text className="text-center" style={{ color: colors.danger }}>{actionError}</Text> : null}
        {isLoading ? <LoadingState message="Загружаем заявки..." /> : null}
        {error && !isLoading ? <ErrorState message={error} onRetry={load} /> : null}
        {!isLoading && !error && requests.length === 0 ? <EmptyState title="Новых заявок нет" description="Здесь появятся входящие запросы в друзья." /> : null}
        {!isLoading && !error ? requests.map((request) => (
          <SocialUserRow key={request.id} user={request.user} onOpen={() => router.push(`/user/${request.user.id}`)}>
            <RelationshipActions userId={request.user.id} relationship={{ status: 'incoming_request', requestId: request.id }} />
          </SocialUserRow>
        )) : null}
      </View>
    </Screen>
  );
}
