import { StyleSheet, View } from 'react-native'
import { Text } from 'react-native-paper'
import { spacing } from '@/theme/spacing'
import { useAppTheme } from '@/theme/use-app-theme'

export default function OverviewScreen() {
  const { colors } = useAppTheme()

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text variant="titleLarge" style={{ color: colors.textPrimary }}>
        Overview
      </Text>
      <Text
        variant="bodyMedium"
        style={[styles.subtitle, { color: colors.textSecondary }]}
      >
        Job application metrics will appear here.
      </Text>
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
  subtitle: {
    textAlign: 'center',
  },
})
