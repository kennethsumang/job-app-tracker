import { authClient } from '@/features/auth/lib/auth-client'
import type { AuthUser, GoogleSignInPayload } from '@/features/auth/types'

interface ClientError {
  message?: string
  status?: number
  statusText?: string
}

interface ClientResult<T> {
  data: T | null
  error: ClientError | null
}

function isNetworkFailureMessage(message: string | undefined): boolean {
  if (!message) return false
  const lower = message.toLowerCase()
  return (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('load failed') ||
    lower.includes('fetch failed') ||
    lower.includes('connection refused') ||
    lower.includes('econnrefused')
  )
}

function mapClientError(error: ClientError): Error {
  const status = error.status
  if (
    status === 0 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    isNetworkFailureMessage(error.message)
  ) {
    return new Error('api_unreachable')
  }
  if (status === 401 || status === 404 || status === 405) {
    return new Error('invalid_api_server')
  }
  return new Error(error.message ?? 'Request failed')
}

function isValidSocialSignInData(data: unknown): boolean {
  if (data === null || typeof data !== 'object') return false
  const candidate = data as { url?: unknown; user?: unknown }
  return (
    (typeof candidate.url === 'string' && candidate.url.length > 0) ||
    (candidate.user !== null && typeof candidate.user === 'object')
  )
}

/**
 * Unwraps a better-auth client result, throwing an `Error` with a normalized
 * code or server message when the request failed so callers can surface it via
 * `humaniseError`.
 */
function unwrap<T>(result: ClientResult<T>): T {
  if (result.error) {
    throw mapClientError(result.error)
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
    let result: ClientResult<unknown>
    try {
      result = (await authClient.signIn.social({
        provider: 'google',
        callbackURL: payload?.callbackURL,
        errorCallbackURL: payload?.errorCallbackURL,
      })) as ClientResult<unknown>
    } catch (error) {
      if (
        error instanceof TypeError ||
        (error instanceof DOMException &&
          (error.name === 'AbortError' || error.name === 'TimeoutError'))
      ) {
        throw new Error('api_unreachable')
      }
      throw error
    }

    const data = unwrap(result)
    if (!isValidSocialSignInData(data)) {
      throw new Error('invalid_api_server')
    }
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
