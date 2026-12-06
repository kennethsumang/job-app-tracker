import { useColorScheme } from 'react-native'
import {
  type AppColorTokens,
  darkColors,
  darkPaperTheme,
  lightColors,
  lightPaperTheme,
} from './colors'

/**
 * Resolves the active semantic color tokens and React Native Paper MD3 theme
 * based on the device's OS color scheme preference.
 */
export function useAppTheme(): {
  scheme: 'light' | 'dark'
  colors: AppColorTokens
  paperTheme: typeof lightPaperTheme
} {
  const colorScheme = useColorScheme() === 'dark' ? 'dark' : 'light'

  return {
    scheme: colorScheme,
    colors: colorScheme === 'dark' ? darkColors : lightColors,
    paperTheme: colorScheme === 'dark' ? darkPaperTheme : lightPaperTheme,
  }
}
