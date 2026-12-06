import { Stack } from 'expo-router'

/**
 * Unauthenticated navigation stack.
 */
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="sign-in" />
    </Stack>
  )
}
