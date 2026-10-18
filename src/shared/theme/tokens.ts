export type ResolvedTheme = 'light' | 'dark';
export type ThemePreference = 'system' | ResolvedTheme;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, section: 32, screen: 40 } as const;
export const radius = { xs: 8, sm: 12, md: 18, lg: 22, xl: 30, full: 999 } as const;
export const typography = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '700' },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
} as const;

// Existing blue, violet, cyan and pink are retained as the starting brand palette.
export const brand = {
  violet: '#805BDB', pink: '#F36E9F', orange: '#F59A57', yellow: '#F2C85A',
  lime: '#AED96A', mint: '#5FCBA5', cyan: '#43BEDA', blue: '#5B7CFA', red: '#E96870',
} as const;

export const themeShadows = {
  light: {
    card: { shadowColor: '#343044', shadowOpacity: 0.055, shadowRadius: 12, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
    floating: { shadowColor: '#343044', shadowOpacity: 0.12, shadowRadius: 9, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  },
  dark: {
    card: { shadowColor: '#000000', shadowOpacity: 0, shadowRadius: 0, shadowOffset: { width: 0, height: 0 }, elevation: 0 },
    floating: { shadowColor: '#000000', shadowOpacity: 0, shadowRadius: 0, shadowOffset: { width: 0, height: 0 }, elevation: 0 },
  },
} as const;

export const themeColors = {
  light: {
    background: '#F7F6F4', surface: '#FFFFFF', surfaceSecondary: '#EFEDF0',
    surfaceElevated: '#FFFFFF', surfaceGlass: 'rgba(255,255,255,0.86)',
    textPrimary: '#24212D', textSecondary: '#686574', textTertiary: '#9995A2',
    textMuted: '#9995A2', border: 'rgba(36,33,45,0.07)', borderStrong: 'rgba(36,33,45,0.13)',
    overlay: 'rgba(25,20,36,0.45)',
    violetSolid: brand.violet, violetSubtle: '#EEE8FC',
    pinkSolid: brand.pink, pinkSubtle: '#FCE8F0', pinkText: '#A82960',
    yellowSolid: brand.yellow, yellowSubtle: '#FCF2D8',
    mintSubtle: '#E4F6ED',
    accent: brand.violet, accentSecondary: brand.pink,
    cyan: brand.cyan, green: brand.mint, lime: brand.lime, pink: brand.pink, orange: brand.orange,
    success: '#258D64', warning: '#956918', danger: '#C74654', info: '#4969D5', onAccent: '#FFFFFF',
  },
  dark: {
    background: '#15131C', surface: '#201D29', surfaceSecondary: '#2B2735',
    surfaceElevated: '#302B3B', surfaceGlass: 'rgba(32,29,41,0.88)',
    textPrimary: '#F7F5FA', textSecondary: '#B9B4C4', textTertiary: '#8C8699',
    textMuted: '#8C8699', border: 'rgba(245,241,255,0.07)', borderStrong: 'rgba(245,241,255,0.14)',
    overlay: 'rgba(7,5,13,0.65)',
    violetSolid: '#FF79B8', violetSubtle: '#422836',
    pinkSolid: '#FF79B8', pinkSubtle: '#422836', pinkText: '#FFB9D3',
    yellowSolid: '#F2C85A', yellowSubtle: '#413622',
    mintSubtle: '#213D35',
    accent: '#FF79B8', accentSecondary: '#FF79B8',
    cyan: '#6ECDE2', green: '#72D6AB', lime: '#BDDF7D', pink: '#FF79B8', orange: '#F4AB72',
    success: '#79D7AE', warning: '#E9C57C', danger: '#FF8590', info: '#9AB3FF', onAccent: '#201627',
  },
} as const;

export type ThemeColors = (typeof themeColors)[ResolvedTheme];
