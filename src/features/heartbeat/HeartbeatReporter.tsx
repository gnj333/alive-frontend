import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useUnit } from 'effector-react';

import { $currentUser } from '@/features/auth/model';
import { heartbeatActive } from './model';

export function HeartbeatReporter() {
  const [user, active] = useUnit([$currentUser, heartbeatActive]);
  useEffect(() => {
    if (!user) return;
    if (AppState.currentState === 'active') active();
    const listener = AppState.addEventListener('change', (state) => { if (state === 'active') active(); });
    return () => listener.remove();
  }, [user?.id, active]);
  return null;
}
