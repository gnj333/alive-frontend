import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export async function getDevicePushToken(): Promise<string | null> {
  if (!Device.isDevice || Constants.appOwnership === 'expo') return null;
  const projectId = Constants.easConfig?.projectId ?? process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
  if (typeof projectId !== 'string' || !projectId) throw new Error('Укажите EAS projectId для push-уведомлений.');
  const current = await Notifications.getPermissionsAsync();
  const permission = current.status === 'undetermined' ? await Notifications.requestPermissionsAsync() : current;
  if (!permission.granted) throw new Error('Уведомления выключены. Разрешите их в настройках устройства.');
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Pulse', importance: Notifications.AndroidImportance.HIGH,
    });
  }
  return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}

export function subscribeToPushResponses(onResponse: (data: unknown) => void): () => void {
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => onResponse(response.notification.request.content.data));
  return () => subscription.remove();
}

export async function getLastPushResponse(): Promise<unknown | null> {
  return (await Notifications.getLastNotificationResponseAsync())?.notification.request.content.data ?? null;
}

export async function clearLastPushResponse(): Promise<void> {
  await Notifications.clearLastNotificationResponseAsync();
}
