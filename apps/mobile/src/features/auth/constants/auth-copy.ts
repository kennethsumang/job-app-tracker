/**
 * Centralized user-facing copy for the mobile auth flow, mirroring
 * `apps/web/src/features/auth/locales/en/auth.json`.
 */
export const AUTH_COPY = {
  appName: 'Job App Tracker',
  login: {
    subtitle: 'Sign in to manage your job applications',
    continueWithGoogle: 'Continue with Google',
    submitting: 'Redirecting to Google…',
    googleHint: 'Sign in or create an account automatically with Google.',
    error: 'An unexpected error occurred. Please try again.',
  },
  session: {
    signOut: 'Sign Out',
    signingOut: 'Signing out…',
  },
} as const
