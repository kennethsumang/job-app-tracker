import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, Text } from 'react-native-paper'
import { AuthShell } from '@/features/auth/components/AuthShell'
import { ErrorBanner } from '@/features/auth/components/ErrorBanner'
import { GoogleIcon } from '@/features/auth/components/GoogleIcon'
import { AUTH_COPY } from '@/features/auth/constants/auth-copy'
import { useGoogleSignIn } from '@/features/auth/hooks/use-auth'
import { humaniseError } from '@/lib/auth-errors'
import { radii, spacing } from '@/theme/spacing'
import { useAppTheme } from '@/theme/use-app-theme'

function renderGoogleButtonIcon() {
  return <GoogleIcon size={20} />
}

/**
 * Mobile Google Sign-in screen.
 *
 * Mirrors `apps/web/src/features/auth/pages/LoginPage.tsx` using Material
 * Design 3 components (`react-native-paper`) and Better Auth's Google OAuth
 * 2.0 endpoint via `@better-auth/expo`.
 */
export function SignInScreen() {
  const { colors } = useAppTheme()
  const params = useLocalSearchParams<{ error?: string | string[] }>()
  const { signIn, isPending } = useGoogleSignIn()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const rawQueryError = Array.isArray(params.error)
    ? params.error[0]
    : params.error
  const displayedError =
    submitError ?? (rawQueryError ? humaniseError(rawQueryError) : null)

  async function handleGoogleSignIn() {
    setSubmitError(null)
    try {
      await signIn()
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? humaniseError(error.message)
          : AUTH_COPY.login.error,
      )
    }
  }

  return (
    <AuthShell subtitle={AUTH_COPY.login.subtitle}>
      <View style={styles.actions}>
        {displayedError ? <ErrorBanner message={displayedError} /> : null}

        <Button
          mode="outlined"
          disabled={isPending}
          loading={isPending}
          onPress={handleGoogleSignIn}
          icon={isPending ? undefined : renderGoogleButtonIcon}
          textColor={colors.textPrimary}
          contentStyle={styles.googleButtonContent}
          labelStyle={styles.googleButtonLabel}
          style={[
            styles.googleButton,
            {
              borderColor: colors.divider,
            },
          ]}
          accessibilityLabel={
            isPending
              ? AUTH_COPY.login.submitting
              : AUTH_COPY.login.continueWithGoogle
          }
          accessibilityState={{ disabled: isPending, busy: isPending }}
          testID="google-sign-in-button"
        >
          {isPending
            ? AUTH_COPY.login.submitting
            : AUTH_COPY.login.continueWithGoogle}
        </Button>

        <Text
          variant="bodySmall"
          style={[styles.hint, { color: colors.textSecondary }]}
        >
          {AUTH_COPY.login.googleHint}
        </Text>
      </View>
    </AuthShell>
  )
}

const styles = StyleSheet.create({
  actions: {
    gap: 20,
  },
  googleButton: {
    borderRadius: radii.md,
    borderWidth: 1,
  },
  googleButtonContent: {
    minHeight: 48,
    paddingVertical: spacing.xs,
  },
  googleButtonLabel: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0,
  },
  hint: {
    textAlign: 'center',
  },
})
