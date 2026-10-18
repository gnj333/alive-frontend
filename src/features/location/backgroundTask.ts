import * as ExpoLocation from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { z } from 'zod';

import { apiClient } from '@/shared/api/client';
import { deleteSecureValue, getSecureValue, setSecureValue } from '@/shared/storage/secureStorage';
import { getSharing, putLocation } from './api';

const TASK_NAME = 'pulse-consented-location';
const KEY = 'pulse.backgroundLocation';
let taskOperation = Promise.resolve();
const configSchema = z.object({ userId: z.uuid(), revision: z.uuid() });
type Config = z.infer<typeof configSchema>;

export async function getBackgroundConfig(): Promise<Config | null> {
  const value = await getSecureValue(KEY);
  if (!value) return null;
  try { return configSchema.parse(JSON.parse(value)); } catch { return null; }
}

async function stopTask(): Promise<void> {
  await deleteSecureValue(KEY);
  try {
    if (Platform.OS !== 'web' && await TaskManager.isAvailableAsync() && await ExpoLocation.hasStartedLocationUpdatesAsync(TASK_NAME)) {
      await ExpoLocation.stopLocationUpdatesAsync(TASK_NAME);
    }
  } catch {
    // Consent is already cleared locally; the task checks it before every upload.
  }
}

export function stopBackgroundUpdates(): Promise<void> {
  const operation = taskOperation.then(stopTask);
  taskOperation = operation.catch(() => undefined);
  return operation;
}

export function startBackgroundUpdates(config: Config): Promise<void> {
  const operation = taskOperation.then(() => startTask(config));
  taskOperation = operation.catch(() => undefined);
  return operation;
}

async function startTask(config: Config): Promise<void> {
  if (Platform.OS === 'web' || !await TaskManager.isAvailableAsync()) {
    throw new Error('Фоновая передача доступна только в нативной сборке приложения для iOS и Android');
  }
  await setSecureValue(KEY, JSON.stringify(config), true);
  try {
    if (!await ExpoLocation.hasStartedLocationUpdatesAsync(TASK_NAME)) {
      await ExpoLocation.startLocationUpdatesAsync(TASK_NAME, {
        accuracy: ExpoLocation.Accuracy.Balanced,
        distanceInterval: 100,
        timeInterval: 60000,
        pausesUpdatesAutomatically: true,
        showsBackgroundLocationIndicator: true,
        foregroundService: {
          notificationTitle: 'Pulse передаёт местоположение',
          notificationBody: 'Режим «Всегда» включён. Выключить можно в настройках Pulse.',
          killServiceOnDestroy: true,
        },
      });
    }
  } catch (error) {
    await stopTask();
    throw error;
  }
}

if (Platform.OS !== 'web') {
  TaskManager.defineTask<{ locations: ExpoLocation.LocationObject[] }>(TASK_NAME, async ({ data, error }) => {
    if (error || !data?.locations?.length) return;
    const config = await getBackgroundConfig();
    if (!config) return;
    try {
      const { data: user } = await apiClient.GET('/auth/me');
      if (user?.id !== config.userId) return;
      const sharing = await getSharing();
      if (sharing.mode !== 'always' || sharing.revision !== config.revision) return;
      const position = data.locations[data.locations.length - 1];
      const current = await getBackgroundConfig();
      if (!position || current?.userId !== config.userId || current.revision !== config.revision) return;
      await putLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude,
        accuracy: position.coords.accuracy, revision: config.revision, source: 'background' });
    } catch {
      // The OS may retry with a later sample; never queue location samples or bypass revoked consent.
    }
  });
}
