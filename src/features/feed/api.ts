import { toApiError } from '@/shared/api/ApiError';
import { apiClient } from '@/shared/api/client';
import type { paths } from '@/shared/api/generated/schema';

type FeedOperation = paths['/feed']['get'];
export type GetFeedParams = NonNullable<FeedOperation['parameters']['query']>;
export type FeedResult = FeedOperation['responses'][200]['content']['application/json'];
export type FeedItem = FeedResult['items'][number];

export async function getFeed(params: GetFeedParams): Promise<FeedResult> {
  const { data, error } = await apiClient.GET('/feed', { params: { query: params } });
  if (error || !data) throw toApiError(error, 'Не удалось загрузить ленту');
  return data;
}
