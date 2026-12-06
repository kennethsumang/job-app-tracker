/**
 * Maps raw Better Auth, Google OAuth, and React Native network error messages
 * or query codes to safe user-facing copy.
 *
 * Mirrors `apps/web/src/lib/auth-errors.ts` with additional mobile network
 * resilience so raw backend internals are never exposed in the UI.
 */
export function humaniseError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('access_denied')) {
    return 'Google sign-in was cancelled. Please try again.'
  }
  if (
    lower.includes('state_not_found') ||
    lower.includes('state_mismatch') ||
    lower.includes('invalid_state')
  ) {
    return 'Your sign-in session expired. Please try again.'
  }
  if (
    lower.includes('oauth_link_error') ||
    lower.includes('account_not_linked')
  ) {
    return 'Unable to link your Google account. Please try again.'
  }
  if (lower.includes('unable_to_get_user_info')) {
    return 'Could not retrieve your Google profile. Please try again.'
  }
  if (
    lower.includes('session expired') ||
    lower.includes('refresh token has expired') ||
    lower.includes('invalid refresh token') ||
    lower.includes('token reuse detected')
  ) {
    return 'Your session has expired. Please sign in again.'
  }
  if (
    lower.includes('too many') ||
    lower.includes('rate limit') ||
    lower.includes('throttled')
  ) {
    return 'Too many attempts. Please try again later.'
  }
  if (
    lower.includes('network request failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('network error') ||
    lower.includes('timed out') ||
    lower.includes('timeout')
  ) {
    return 'Unable to reach the server. Check your internet connection and try again.'
  }
  return 'An unexpected error occurred. Please try again.'
}
