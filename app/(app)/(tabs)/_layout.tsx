import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { useTheme } from '@/shared/theme/ThemeProvider';

const tabIcons = {
  feed: 'home-outline',
  map: 'map-outline',
  'create-status': 'add-circle-outline',
  activity: 'pulse-outline',
  profile: 'person-outline',
} as const;

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surfaceGlass, borderTopColor: colors.border },
        tabBarIcon: ({ color, size }) => (
          <Ionicons
            color={color}
            name={tabIcons[route.name as keyof typeof tabIcons]}
            size={size}
          />
        ),
      })}
    >
      <Tabs.Screen name="feed" options={{ title: 'Главная' }} />
      <Tabs.Screen name="map" options={{ title: 'Карта' }} />
      <Tabs.Screen name="create-status" options={{ title: 'Статус' }} />
      <Tabs.Screen name="activity" options={{ title: 'Активность' }} />
      <Tabs.Screen name="profile" options={{ title: 'Профиль' }} />
    </Tabs>
  );
}
