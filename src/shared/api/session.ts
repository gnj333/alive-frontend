import type { paths } from './generated/schema';
import { deleteSecureValue, getSecureValue, setSecureValue } from '@/shared/storage/secureStorage';

export type TokenPair = paths['/auth/refresh']['post']['responses'][200]['content']['application/json'];
export type AuthUser = paths['/auth/me']['get']['responses'][200]['content']['application/json'];

const REFRESH_TOKEN_KEY = 'pulse.refreshToken';
let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export async function getRefreshToken(): Promise<string | null> {
  return getSecureValue(REFRESH_TOKEN_KEY);
}

export async function saveTokens(tokens: TokenPair): Promise<void> {
  accessToken = tokens.accessToken;
  await setSecureValue(REFRESH_TOKEN_KEY, tokens.refreshToken, true);
}

export async function clearTokens(): Promise<void> {
  accessToken = null;
  await deleteSecureValue(REFRESH_TOKEN_KEY);
}
