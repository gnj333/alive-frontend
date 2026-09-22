import { Redirect } from 'expo-router';
import { useUnit } from 'effector-react';

import { $isAuthenticated } from '@/features/auth/model';

export default function IndexRoute() {
  const isAuthenticated = useUnit($isAuthenticated);
  return <Redirect href={isAuthenticated ? '/feed' : '/login'} />;
}
