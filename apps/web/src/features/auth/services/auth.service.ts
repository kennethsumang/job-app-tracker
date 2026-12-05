import { authClient } from '@/features/auth/lib/auth-client'
import type { AuthUser, GoogleSignInPayload } from '@/features/auth/types'

interface ClientResult<T> {
  data: T | null
  error: { message?: string } | null
}

/**
 * Unwraps a better-auth client result, throwing an `Error` with the server's
 * message when the request failed so callers can surface it via `humaniseError`.
 */
function unwrap<T>(result: ClientResult<T>): T {
  if (result.error) {
    throw new Error(result.error.message ?? 'Request failed')
  }
  return result.data as T
}

/**
 * AuthService
 * Service for handling user authentication via Google OAuth 2.0. All calls go
 * through the better-auth client, which talks to the web app's `/api/auth`
 * proxy (forwarded to the API's better-auth instance). The session cookie is
 * managed by better-auth.
 */
class AuthService {
  /**
   * Initiates Google OAuth 2.0 sign-in via Better Auth's social sign-in flow.
   * Better Auth redirects the browser to Google's consent screen when
   * `redirect` is true.
   *
   * @param   {GoogleSignInPayload} [payload] - Optional post-auth callback URLs.
   * @returns {Promise<void>}
   */
  async signInWithGoogle(payload?: GoogleSignInPayload): Promise<void> {
    unwrap(
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: payload?.callbackURL,
        errorCallbackURL: payload?.errorCallbackURL,
      }),
    )
  }

  /**
   * Signs out the currently authenticated user.
   * @returns {Promise<void>}
   */
  async signOut(): Promise<void> {
    unwrap(await authClient.signOut())
  }

  /**
   * Gets the currently authenticated user's profile.
   * @returns {Promise<AuthUser | null>} The user, or `null` when not signed in.
   */
  async getCurrentUser(): Promise<AuthUser | null> {
    const data = unwrap(await authClient.getSession())
    return data?.user ?? null
  }
}

export { AuthService }
