import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export async function getSecureValue(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return globalThis.localStorage?.getItem(key) ?? null;
  }
  return SecureStore.getItemAsync(key);
}

export async function setSecureValue(key: string, value: string, availableAfterFirstUnlock = false): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value, availableAfterFirstUnlock
    ? { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK } : undefined);
}

export async function deleteSecureValue(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}
