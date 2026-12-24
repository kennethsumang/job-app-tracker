/**
 * Maps raw auth/API/OAuth error messages and codes to user-facing copy.
 *
 * Business logic that calls the auth service or reads OAuth callback query
 * parameters should run errors through this before displaying them.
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
  if (lower.includes('validation failed')) {
    return 'Please check your input and try again.'
  }
  if (
    lower.includes('too many') ||
    lower.includes('rate limit') ||
    lower.includes('throttled')
  ) {
    return 'Too many attempts. Please try again later.'
  }
  if (
    lower.includes('api_unreachable') ||
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('load failed') ||
    lower.includes('connection refused') ||
    lower.includes('econnrefused')
  ) {
    return 'Unable to reach the API server. Please check your internet connection and API server settings, then try again.'
  }
  if (lower.includes('invalid_api_server')) {
    return 'The configured server is not a valid Job App Tracker API. Please check your API server settings and try again.'
  }
  // Fallback: never expose raw backend error messages to the end user.
  return 'An unexpected error occurred. Please try again.'
}
