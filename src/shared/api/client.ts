import createClient from 'openapi-fetch';

import type { paths } from './generated/schema';
import { env } from '../config/env';
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from './session';

const publicClient = createClient<paths>({ baseUrl: env.EXPO_PUBLIC_API_URL });
let refreshPromise: Promise<boolean> | null = null;
let sessionExpiredHandler: (() => void) | null = null;

export function setSessionExpiredHandler(handler: () => void): void {
  sessionExpiredHandler = handler;
}

export async function waitForPendingRefresh(): Promise<void> {
  if (refreshPromise) await refreshPromise;
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) {
    return false;
  }

  const { data, error } = await publicClient.POST('/auth/refresh', {
    body: { refreshToken },
  });
  // A logout or another account's login may have happened while refresh was in flight.
  if (await getRefreshToken() !== refreshToken) return false;
  if (error || !data) {
    await clearTokens();
    sessionExpiredHandler?.();
    return false;
  }

  await saveTokens(data);
  return true;
}

export async function authenticatedFetch(input: Request): Promise<Response> {
  const headers = new Headers(input.headers);
  const accessToken = getAccessToken();
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const request = new Request(input, { headers });
  const retryRequest = request.clone();
  const response = await fetch(request);
  const publicAuthPaths = ['/auth/register', '/auth/login', '/auth/refresh', '/auth/logout'];
  const isPublicAuthEndpoint = publicAuthPaths.includes(new URL(request.url).pathname);

  if (response.status !== 401 || isPublicAuthEndpoint) {
    return response;
  }

  refreshPromise ??= refreshAccessToken().finally(() => {
    refreshPromise = null;
  });
  if (!(await refreshPromise)) {
    return response;
  }

  const retryHeaders = new Headers(retryRequest.headers);
  retryHeaders.set('Authorization', `Bearer ${getAccessToken() ?? ''}`);
  return fetch(new Request(retryRequest, { headers: retryHeaders }));
}

export const apiClient = createClient<paths>({
  baseUrl: env.EXPO_PUBLIC_API_URL,
  fetch: authenticatedFetch,
});
