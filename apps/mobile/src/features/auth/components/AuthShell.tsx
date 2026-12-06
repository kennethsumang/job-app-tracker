import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Text } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'
import { AUTH_COPY } from '@/features/auth/constants/auth-copy'
import { spacing } from '@/theme/spacing'
import { useAppTheme } from '@/theme/use-app-theme'

interface AuthShellProps {
  /** Contextual subtitle displayed beneath the application title. */
  subtitle: string
  /** Main authentication content. */
  children: ReactNode
}

/**
 * Rounded Material briefcase icon mirroring MUI's `WorkOutlineRoundedIcon` in
 * `apps/web/src/features/auth/components/AuthShell.tsx`.
 */
function BriefcaseIcon({ color }: Readonly<{ color: string }>) {
  return (
    <Svg
      width={64}
      height={64}
      viewBox="0 0 24 24"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        fill={color}
        d="M14 6V4h-4v2h4zM4 8v11h16V8H4zm16-2c1.11 0 2 .89 2 2v11c0 1.11-.89 2-2 2H4c-1.11 0-2-.89-2-2l.01-11c0-1.11.88-2 1.99-2h4V4c0-1.11.89-2 2-2h4c1.11 0 2 .89 2 2v2h4z"
      />
    </Svg>
  )
}

/**
 * Full-screen Material Design auth shell shared by authentication screens.
 * Mirrors `apps/web`'s `AuthShell` with safe-area padding and responsive
 * `maxWidth: 400` centering for phones and tablets.
 */
export function AuthShell({ subtitle, children }: Readonly<AuthShellProps>) {
  const { colors } = useAppTheme()

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <BriefcaseIcon color={colors.primary} />
            </View>
            <Text
              variant="headlineSmall"
              accessibilityRole="header"
              style={[styles.title, { color: colors.textPrimary }]}
            >
              {AUTH_COPY.appName}
            </Text>
            <Text
              variant="bodyMedium"
              style={[styles.subtitle, { color: colors.textSecondary }]}
            >
              {subtitle}
            </Text>
          </View>

          {children}
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  content: {
    width: '100%',
    maxWidth: 400,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  iconContainer: {
    marginBottom: spacing.md,
  },
  title: {
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.xs,
    textAlign: 'center',
  },
})
