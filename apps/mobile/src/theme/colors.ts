import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper'

/**
 * Semantic color tokens aligned with `apps/web`'s Material UI palette so the
 * mobile and web apps share a unified visual identity across light & dark OS
 * appearance modes.
 */
export interface AppColorTokens {
  primary: string
  onPrimary: string
  background: string
  surface: string
  textPrimary: string
  textSecondary: string
  divider: string
  errorBackground: string
  errorText: string
  errorIcon: string
  tint: string
  tabIconDefault: string
}

export const lightColors: AppColorTokens = {
  primary: '#1976d2',
  onPrimary: '#ffffff',
  background: '#ffffff',
  surface: '#ffffff',
  textPrimary: 'rgba(0, 0, 0, 0.87)',
  textSecondary: 'rgba(0, 0, 0, 0.6)',
  divider: 'rgba(0, 0, 0, 0.23)',
  errorBackground: '#fdeded',
  errorText: '#5f2120',
  errorIcon: '#d32f2f',
  tint: '#1976d2',
  tabIconDefault: '#9e9e9e',
}

export const darkColors: AppColorTokens = {
  primary: '#90caf9',
  onPrimary: 'rgba(0, 0, 0, 0.87)',
  background: '#121212',
  surface: '#1e1e1e',
  textPrimary: '#ffffff',
  textSecondary: 'rgba(255, 255, 255, 0.7)',
  divider: 'rgba(255, 255, 255, 0.23)',
  errorBackground: '#160b0b',
  errorText: '#f4c7c7',
  errorIcon: '#f44336',
  tint: '#90caf9',
  tabIconDefault: '#757575',
}

export const lightPaperTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 2, // 8px base corner radius (roundness * 4 in MD3)
  colors: {
    ...MD3LightTheme.colors,
    primary: lightColors.primary,
    onPrimary: lightColors.onPrimary,
    background: lightColors.background,
    surface: lightColors.surface,
    onSurface: lightColors.textPrimary,
    onSurfaceVariant: lightColors.textSecondary,
    outline: lightColors.divider,
    error: lightColors.errorIcon,
    errorContainer: lightColors.errorBackground,
    onErrorContainer: lightColors.errorText,
  },
}

export const darkPaperTheme: MD3Theme = {
  ...MD3DarkTheme,
  roundness: 2,
  colors: {
    ...MD3DarkTheme.colors,
    primary: darkColors.primary,
    onPrimary: darkColors.onPrimary,
    background: darkColors.background,
    surface: darkColors.surface,
    onSurface: darkColors.textPrimary,
    onSurfaceVariant: darkColors.textSecondary,
    outline: darkColors.divider,
    error: darkColors.errorIcon,
    errorContainer: darkColors.errorBackground,
    onErrorContainer: darkColors.errorText,
  },
}
