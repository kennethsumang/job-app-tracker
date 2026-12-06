import { StyleSheet, View } from 'react-native'
import { Button, Surface, Text } from 'react-native-paper'
import { AUTH_COPY, useAuthStore, useSignOut } from '@/features/auth'
import { radii, spacing } from '@/theme/spacing'
import { useAppTheme } from '@/theme/use-app-theme'

export default function HomeScreen() {
  const { colors } = useAppTheme()
  const user = useAuthStore((s) => s.user)
  const { signOut, isPending } = useSignOut()

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Surface
        elevation={1}
        style={[styles.card, { backgroundColor: colors.surface }]}
      >
        <Text
          variant="titleLarge"
          style={[styles.heading, { color: colors.textPrimary }]}
        >
          {user?.name ? `Welcome, ${user.name}` : 'Welcome back'}
        </Text>
        {user?.email ? (
          <Text
            variant="bodyMedium"
            style={[styles.email, { color: colors.textSecondary }]}
          >
            {user.email}
          </Text>
        ) : null}

        <Button
          mode="outlined"
          disabled={isPending}
          loading={isPending}
          onPress={() => {
            void signOut()
          }}
          style={[styles.signOutButton, { borderColor: colors.divider }]}
          testID="sign-out-button"
        >
          {isPending ? AUTH_COPY.session.signingOut : AUTH_COPY.session.signOut}
        </Button>
      </Surface>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: radii.lg,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  heading: {
    fontWeight: '700',
    textAlign: 'center',
  },
  email: {
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  signOutButton: {
    width: '100%',
    borderRadius: radii.md,
  },
})
