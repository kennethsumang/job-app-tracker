import { authClient } from '@/features/auth/lib/auth-client'
import { clearAuthStorage } from '@/features/auth/lib/secure-storage'
import type {
  AuthUser,
  GoogleSignInOutcome,
  GoogleSignInPayload,
} from '@/features/auth/types'
import { env } from '@/lib/env'
import { APP_HOME_ROUTE, AUTH_SIGN_IN_ROUTE } from '@/shared/constants/routes'

interface ClientResult<T> {
  data: T | null
  error: { message?: string; code?: string } | null
}

function unwrap<T>(result: ClientResult<T>): T {
  if (result.error) {
    throw new Error(
      result.error.message ?? result.error.code ?? 'Request failed',
    )
  }
  return result.data as T
}

/**
 * AuthService
 *
 * Encapsulates mobile Google OAuth 2.0 authentication and session lifecycle
 * operations against the NestJS API's Better Auth endpoints via
 * `@better-auth/expo`.
 */
export class AuthService {
  /**
   * Launches Better Auth's Google OAuth flow inside an isolated system browser
   * (`ASWebAuthenticationSession` / Chrome Custom Tabs).
   *
   * Returns `'cancelled'` when the user dismisses the system browser sheet
   * without completing sign-in, `'authenticated'` when a valid session is
   * established, or throws an `Error` for server/OAuth/network failures.
   */
  async signInWithGoogle(
    payload?: GoogleSignInPayload,
  ): Promise<GoogleSignInOutcome> {
    const result = await authClient.signIn.social({
      provider: 'google',
      callbackURL: payload?.callbackURL ?? APP_HOME_ROUTE,
      errorCallbackURL: payload?.errorCallbackURL ?? AUTH_SIGN_IN_ROUTE,
    })

    if (result?.error) {
      throw new Error(
        result.error.message ?? result.error.code ?? 'Google sign-in failed',
      )
    }

    const sessionResult = await authClient.getSession()
    if (sessionResult?.error) {
      throw new Error(
        sessionResult.error.message ?? 'Failed to verify session after sign-in',
      )
    }

    return sessionResult?.data?.user ? 'authenticated' : 'cancelled'
  }

  /**
   * Revokes the active server session and wipes local SecureStore auth keys.
   */
  async signOut(): Promise<void> {
    try {
      unwrap(await authClient.signOut())
    } finally {
      await clearAuthStorage(env.appScheme)
    }
  }

  /**
   * Fetches the currently authenticated user's profile from `/api/auth/get-session`.
   */
  async getCurrentUser(): Promise<AuthUser | null> {
    const data = unwrap(await authClient.getSession())
    return data?.user ?? null
  }
}
