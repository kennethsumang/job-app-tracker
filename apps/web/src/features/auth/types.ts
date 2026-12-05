/**
 * Shared auth types used by the auth service, hooks, and pages.
 */
import type { AuthSession, AuthUser } from '@/features/auth/lib/auth-client'

/** Inferred better-auth session and user types. */
export type { AuthSession, AuthUser }

/** Options for initiating Google OAuth sign-in. */
export interface GoogleSignInPayload {
  /** Destination path or URL after successful Google sign-in. */
  callbackURL?: string
  /** Destination path or URL when Google OAuth fails or is cancelled. */
  errorCallbackURL?: string
}
