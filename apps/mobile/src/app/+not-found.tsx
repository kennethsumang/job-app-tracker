import { Link, Stack } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Button, Text } from 'react-native-paper'
import { spacing } from '@/theme/spacing'
import { useAppTheme } from '@/theme/use-app-theme'

export default function NotFoundScreen() {
  const { colors } = useAppTheme()

  return (
    <>
      <Stack.Screen options={{ title: 'Not Found', headerShown: true }} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text
          variant="titleLarge"
          style={[styles.title, { color: colors.textPrimary }]}
        >
          This screen does not exist.
        </Text>
        <Link href="/" asChild>
          <Button mode="contained">Go to home screen</Button>
        </Link>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    textAlign: 'center',
  },
})
