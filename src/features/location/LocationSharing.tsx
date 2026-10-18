import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useUnit } from 'effector-react';
import * as ExpoLocation from 'expo-location';

import { $currentUser, $isSessionRestored } from '@/features/auth/model';
import { $locationState, locationOpened, locationSampled } from './model';

export function LocationSharing() {
  const [user, restored, state, load, sampled] = useUnit([$currentUser, $isSessionRestored, $locationState, locationOpened, locationSampled]);
  const enabled = !!user && state.userId === user.id && !state.paused && state.sharing?.mode !== 'off' && !!state.sharing?.revision;

  useEffect(() => {
    if (restored && user) load();
    const listener = AppState.addEventListener('change', (next) => { if (next === 'active' && user) load(); });
    return () => listener.remove();
  }, [restored, user?.id, load]);

  useEffect(() => {
    if (!enabled) return;
    let mounted = true;
    let starting = false;
    let subscription: ExpoLocation.LocationSubscription | undefined;
    const start = async () => {
      if (starting || subscription) return;
      starting = true;
      try {
        const permission = await ExpoLocation.getForegroundPermissionsAsync();
        if (!mounted || AppState.currentState !== 'active' || permission.status !== 'granted') return;
        const watcher = await ExpoLocation.watchPositionAsync({ accuracy: ExpoLocation.Accuracy.Balanced, timeInterval: 30000, distanceInterval: 50 }, (position) => {
          if (mounted && AppState.currentState === 'active') sampled({ latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: position.coords.accuracy });
        });
        if (mounted && AppState.currentState === 'active') subscription = watcher;
        else watcher.remove();
      } finally { starting = false; }
    };
    if (AppState.currentState === 'active') void start().catch(() => undefined);
    const listener = AppState.addEventListener('change', (next) => {
      if (next === 'active' && !subscription) void start().catch(() => undefined);
      if (next !== 'active') { subscription?.remove(); subscription = undefined; }
    });
    return () => { mounted = false; subscription?.remove(); listener.remove(); };
  }, [enabled, user?.id, sampled]);
  return null;
}
