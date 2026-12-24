import { humaniseError } from '@/lib/auth-errors'

describe('humaniseError', () => {
  it('humanises Google OAuth access_denied error', () => {
    expect(humaniseError('access_denied')).toBe(
      'Google sign-in was cancelled. Please try again.',
    )
  })

  it('humanises state_not_found / state_mismatch OAuth errors', () => {
    expect(humaniseError('state_not_found')).toBe(
      'Your sign-in session expired. Please try again.',
    )
    expect(humaniseError('state_mismatch')).toBe(
      'Your sign-in session expired. Please try again.',
    )
  })

  it('humanises oauth_link_error / account_not_linked errors', () => {
    expect(humaniseError('oauth_link_error')).toBe(
      'Unable to link your Google account. Please try again.',
    )
  })

  it('humanises unable_to_get_user_info error', () => {
    expect(humaniseError('unable_to_get_user_info')).toBe(
      'Could not retrieve your Google profile. Please try again.',
    )
  })

  it('humanises rate limit / too many attempts message', () => {
    expect(humaniseError('too many requests')).toBe(
      'Too many attempts. Please try again later.',
    )
  })

  it("humanises 'session expired' / 'refresh token has expired' message", () => {
    expect(humaniseError('Refresh token has expired')).toBe(
      'Your session has expired. Please sign in again.',
    )
    expect(humaniseError('Session expired')).toBe(
      'Your session has expired. Please sign in again.',
    )
  })

  it("humanises 'validation failed' message", () => {
    expect(humaniseError('Validation failed')).toBe(
      'Please check your input and try again.',
    )
  })

  it('humanises unreachable API server errors', () => {
    expect(humaniseError('api_unreachable')).toBe(
      'Unable to reach the API server. Please check your internet connection and API server settings, then try again.',
    )
    expect(humaniseError('Failed to fetch')).toBe(
      'Unable to reach the API server. Please check your internet connection and API server settings, then try again.',
    )
    expect(humaniseError('Connection refused')).toBe(
      'Unable to reach the API server. Please check your internet connection and API server settings, then try again.',
    )
  })

  it('humanises invalid API server errors', () => {
    expect(humaniseError('invalid_api_server')).toBe(
      'The configured server is not a valid Job App Tracker API. Please check your API server settings and try again.',
    )
  })

  it('returns a generic message for unknown errors', () => {
    expect(humaniseError('Something went wrong')).toBe(
      'An unexpected error occurred. Please try again.',
    )
  })
})
