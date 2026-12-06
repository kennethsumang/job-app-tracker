import { StatusBar } from 'expo-status-bar'
import { Platform, StyleSheet, View } from 'react-native'
import { Text } from 'react-native-paper'
import { AUTH_COPY } from '@/features/auth'
import { spacing } from '@/theme/spacing'
import { useAppTheme } from '@/theme/use-app-theme'

export default function ModalScreen() {
  const { colors } = useAppTheme()

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text variant="titleLarge" style={{ color: colors.textPrimary }}>
        {AUTH_COPY.appName}
      </Text>
      <Text
        variant="bodyMedium"
        style={[styles.description, { color: colors.textSecondary }]}
      >
        Track your job applications, interviews, and notes on the go.
      </Text>
      <StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  description: {
    textAlign: 'center',
  },
})
