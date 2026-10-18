import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useUnit } from 'effector-react';

import { $currentUser } from '@/features/auth/model';
import { $commentsError, $isCommentsLoading, commentsOpened } from '@/features/comments/model';
import { CommentComposer } from '@/features/comments/ui/CommentComposer';
import { CommentList } from '@/features/comments/ui/CommentList';
import { $groups, groupsOpened } from '@/features/groups/model';
import {
  $isReactionsLoading,
  $reactionCount,
  $reactionsError,
  $statusReactions,
  $viewerReaction,
  reactionsOpened,
} from '@/features/reactions/model';
import { ReactionList } from '@/features/reactions/ui/ReactionList';
import { ReactionSelector } from '@/features/reactions/ui/ReactionSelector';
import { $viewRecordError, statusViewed, viewsOpened } from '@/features/views/model';
import { StatusViewList } from '@/features/views/ui/StatusViewList';
import {
  $deletedStatusId,
  $isStatusDeleting,
  $isStatusLoading,
  $selectedStatus,
  $statusDeleteError,
  $statusDetailsError,
  statusDeleteRequested,
  statusOpened,
} from '../model';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Screen } from '@/shared/ui/Screen';
import { StatusCard } from './StatusCard';
import { StatusScreenHeader } from './StatusScreenHeader';

type StatusDetailsScreenProps = { statusId: string };

export function StatusDetailsScreen({ statusId }: StatusDetailsScreenProps) {
  const [
    status, loading, detailsError, deleting, deleteError, deletedId, user, groups, reactions, reactionCount,
    viewerReaction, reactionsLoading, reactionsError, commentsLoading, commentsError, loadGroups, load,
    loadReactions, loadComments, remove, viewRecordError, recordView, loadViews,
  ] = useUnit([
    $selectedStatus, $isStatusLoading, $statusDetailsError, $isStatusDeleting, $statusDeleteError,
    $deletedStatusId, $currentUser, $groups, $statusReactions, $reactionCount, $viewerReaction,
    $isReactionsLoading, $reactionsError, $isCommentsLoading, $commentsError, groupsOpened, statusOpened,
    reactionsOpened, commentsOpened,
    statusDeleteRequested,
    $viewRecordError, statusViewed, viewsOpened,
  ]);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [showViews, setShowViews] = useState(false);
  const viewedStatusId = useRef<string | null>(null);
  const { colors } = useTheme();
  const router = useRouter();
  useEffect(() => {
    load(statusId);
    loadReactions(statusId);
    loadComments(statusId);
    loadGroups();
  }, [load, loadComments, loadGroups, loadReactions, statusId]);
  useEffect(() => { if (deletedId === statusId) router.replace('/statuses'); }, [deletedId, router, statusId]);
  useEffect(() => { viewedStatusId.current = null; }, [statusId]);
  useEffect(() => {
    if (status?.id === statusId && !loading && user && status.ownerId !== user.id && viewedStatusId.current !== statusId) {
      viewedStatusId.current = statusId;
      recordView(statusId);
    }
  }, [status, statusId, loading, user, recordView]);
  const ownStatus = status?.ownerId === user?.id;
  const visibleGroups = status?.visibilityGroupIds?.map((id) => groups.find((group) => group.id === id)?.name ?? 'Удалённая группа') ?? [];

  return (
    <Screen scroll>
      <View className="w-full max-w-3xl self-center gap-7 pb-8">
        <StatusScreenHeader title="Статус" />
        {loading ? <LoadingState message="Загружаем статус..." /> : null}
        {detailsError && !loading ? <ErrorState message={detailsError} onRetry={() => load(statusId)} /> : null}
        {status && !loading ? (
          <View className="gap-5">
            <StatusCard status={status} />
            {!ownStatus && viewRecordError?.statusId === statusId ? (
              <Card>
                <Text style={{ color: colors.danger }}>{viewRecordError.message}</Text>
                <Button title="Повторить" variant="secondary" onPress={() => recordView(statusId)} />
              </Card>
            ) : null}
            <Card>
              <Text className="text-sm font-bold" style={{ color: colors.textPrimary }}>Ваша реакция</Text>
              <View className="mt-3">
                <ReactionSelector statusId={statusId} reactionCount={reactionCount} viewerReaction={viewerReaction} />
              </View>
            </Card>
            <ReactionList
              items={reactions}
              loading={reactionsLoading}
              error={reactionsError}
              onRetry={() => loadReactions(statusId)}
            />
            <CommentComposer statusId={statusId} disabled={commentsLoading || commentsError !== null} />
            <CommentList statusId={statusId} />
            {ownStatus ? (
              <View className="gap-3">
                <Button title={showViews ? 'Скрыть просмотры' : 'Кто просмотрел'} variant="secondary" onPress={() => {
                  if (!showViews) loadViews(statusId);
                  setShowViews(!showViews);
                }} />
                {showViews ? <StatusViewList statusId={statusId} /> : null}
              </View>
            ) : null}
            {ownStatus ? (
              <Card>
                <Text className="text-sm font-bold" style={{ color: colors.textPrimary }}>Видимость</Text>
                <Text className="mt-2 leading-5" style={{ color: colors.textSecondary }}>
                  {visibleGroups.length > 0 ? visibleGroups.join(', ') : 'Только вы'}
                </Text>
              </Card>
            ) : null}
            {ownStatus ? <Button title="Изменить" onPress={() => router.push(`/statuses/${statusId}/edit`)} /> : null}
            {ownStatus && !confirmingDelete ? <Button title="Удалить статус" variant="danger" onPress={() => setConfirmingDelete(true)} /> : null}
            {ownStatus && confirmingDelete ? (
              <Card>
                <Text className="text-lg font-bold" style={{ color: colors.danger }}>Удалить статус?</Text>
                <Text className="mt-2 leading-5" style={{ color: colors.textSecondary }}>Фото и публикация исчезнут без возможности восстановления.</Text>
                {deleteError ? <Text className="mt-3" style={{ color: colors.danger }}>{deleteError}</Text> : null}
                <View className="mt-5 gap-2">
                  <Button title="Да, удалить" variant="danger" loading={deleting} onPress={() => remove(statusId)} />
                  <Button title="Оставить статус" variant="secondary" disabled={deleting} onPress={() => setConfirmingDelete(false)} />
                </View>
              </Card>
            ) : null}
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
