import { StyleSheet, View } from 'react-native'
import { Surface, Text } from 'react-native-paper'
import Svg, { Path } from 'react-native-svg'
import { radii, spacing } from '@/theme/spacing'
import { useAppTheme } from '@/theme/use-app-theme'

interface ErrorBannerProps {
  /** Human-readable error message. */
  message: string
}

/**
 * Accessible inline Material error alert mirroring MUI `<Alert severity="error" />`
 * in `apps/web/src/features/auth/components/ErrorBanner.tsx`.
 */
export function ErrorBanner({ message }: Readonly<ErrorBannerProps>) {
  const { colors } = useAppTheme()

  return (
    <Surface
      elevation={0}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        {
          backgroundColor: colors.errorBackground,
        },
      ]}
    >
      <View style={styles.iconWrapper}>
        <Svg
          width={20}
          height={20}
          viewBox="0 0 24 24"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Path
            fill={colors.errorIcon}
            d="M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"
          />
        </Svg>
      </View>
      <Text
        variant="bodyMedium"
        style={[styles.message, { color: colors.errorText }]}
      >
        {message}
      </Text>
    </Surface>
  )
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    gap: 12,
  },
  iconWrapper: {
    marginTop: 1,
  },
  message: {
    flex: 1,
  },
})
