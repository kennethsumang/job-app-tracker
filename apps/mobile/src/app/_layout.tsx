import { useFonts } from 'expo-font'
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { PaperProvider } from 'react-native-paper'
import 'react-native-reanimated'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { useAuthSession, useAuthStore } from '@/features/auth'
import { useAppTheme } from '@/theme/use-app-theme'

export { ErrorBoundary } from 'expo-router'

export const unstable_settings = {
  anchor: '(tabs)',
}

// Keep native splash screen visible until fonts and initial session hydrate.
SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    SpaceMono: require('../../assets/fonts/SpaceMono-Regular.ttf'),
  })
  const { isLoading: isSessionLoading } = useAuthSession()

  useEffect(() => {
    if (fontError) {
      throw fontError
    }
  }, [fontError])

  const isReady = fontsLoaded && !isSessionLoading

  useEffect(() => {
    if (isReady) {
      void SplashScreen.hideAsync()
    }
  }, [isReady])

  if (!isReady) {
    return null
  }

  return <RootLayoutNav />
}

function RootLayoutNav() {
  const { scheme, paperTheme } = useAppTheme()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Protected guard={!isAuthenticated}>
              <Stack.Screen name="(auth)" />
            </Stack.Protected>
            <Stack.Protected guard={isAuthenticated}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen
                name="modal"
                options={{ presentation: 'modal', headerShown: true }}
              />
            </Stack.Protected>
          </Stack>
        </ThemeProvider>
      </PaperProvider>
    </SafeAreaProvider>
  )
}
