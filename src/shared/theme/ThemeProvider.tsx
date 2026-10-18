import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

import { getSecureValue, setSecureValue } from '@/shared/storage/secureStorage';
import {
  themeColors,
  themeShadows,
  type ResolvedTheme,
  type ThemeColors,
  type ThemePreference,
} from './tokens';

const THEME_STORAGE_KEY = 'pulse.themePreference';

type ThemeContextValue = {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  colors: ThemeColors;
  shadows: (typeof themeShadows)[ResolvedTheme];
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemTheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    void getSecureValue(THEME_STORAGE_KEY).then((storedPreference) => {
      if (storedPreference === 'system' || storedPreference === 'light' || storedPreference === 'dark') {
        setPreferenceState(storedPreference);
      }
    });
  }, []);

  const resolvedTheme: ResolvedTheme =
    preference === 'system' ? (systemTheme === 'dark' ? 'dark' : 'light') : preference;

  const setPreference = (nextPreference: ThemePreference) => {
    setPreferenceState(nextPreference);
    void setSecureValue(THEME_STORAGE_KEY, nextPreference);
  };

  return (
    <ThemeContext.Provider
      value={{
        preference,
        resolvedTheme,
        colors: themeColors[resolvedTheme],
        shadows: themeShadows[resolvedTheme],
        setPreference,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return theme;
}
