import { toApiError } from '@/shared/api/ApiError';
import { apiClient, waitForPendingRefresh } from '@/shared/api/client';
import { clearTokens, getRefreshToken, saveTokens } from '@/shared/api/session';
import type { LoginForm, RegisterForm } from './schema';

export async function register(input: RegisterForm) {
  const { data, error } = await apiClient.POST('/auth/register', { body: input });
  if (error || !data) {
    throw toApiError(error, 'Не удалось зарегистрироваться');
  }
  await saveTokens(data.tokens);
  return data.user;
}

export async function login(input: LoginForm) {
  const { data, error } = await apiClient.POST('/auth/login', { body: input });
  if (error || !data) {
    throw toApiError(error, 'Не удалось войти');
  }
  await saveTokens(data.tokens);
  return data.user;
}

export async function getMe() {
  const { data, error } = await apiClient.GET('/auth/me');
  if (error || !data) {
    throw toApiError(error, 'Не удалось восстановить сессию');
  }
  return data;
}

export async function restoreSession() {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) {
    return null;
  }

  const { data, error } = await apiClient.POST('/auth/refresh', { body: { refreshToken } });
  if (error || !data) {
    await clearTokens();
    return null;
  }
  await saveTokens(data);
  return getMe();
}

export async function logout(): Promise<void> {
  await waitForPendingRefresh();
  const refreshToken = await getRefreshToken();
  // Stop authenticated requests immediately; server revocation may take longer or fail offline.
  await clearTokens();
  try {
    if (refreshToken) {
      await apiClient.POST('/auth/logout', { body: { refreshToken } });
    }
  } catch {
    // Local logout must still succeed when the API is temporarily unavailable.
  }
}
