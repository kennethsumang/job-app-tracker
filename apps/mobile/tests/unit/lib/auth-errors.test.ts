import { humaniseError } from '@/lib/auth-errors'

describe('humaniseError', () => {
  it('maps Google OAuth access_denied to a friendly cancellation message', () => {
    expect(humaniseError('access_denied')).toBe(
      'Google sign-in was cancelled. Please try again.',
    )
  })

  it.each(['state_not_found', 'state_mismatch', 'invalid_state'])(
    'maps %s to a session-expired sign-in prompt',
    (code) => {
      expect(humaniseError(code)).toBe(
        'Your sign-in session expired. Please try again.',
      )
    },
  )

  it('maps account link and user info failures', () => {
    expect(humaniseError('oauth_link_error')).toBe(
      'Unable to link your Google account. Please try again.',
    )
    expect(humaniseError('unable_to_get_user_info')).toBe(
      'Could not retrieve your Google profile. Please try again.',
    )
  })

  it('maps rate limit and mobile network errors', () => {
    expect(humaniseError('Too many requests')).toBe(
      'Too many attempts. Please try again later.',
    )
    expect(humaniseError('Network request failed')).toBe(
      'Unable to reach the server. Check your internet connection and try again.',
    )
  })

  it('never leaks raw backend error messages', () => {
    expect(humaniseError('ECONNREFUSED 10.0.0.1:5432 stack trace')).toBe(
      'An unexpected error occurred. Please try again.',
    )
  })
})
