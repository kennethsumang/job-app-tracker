import type { AuthSession, AuthUser } from '@/features/auth/lib/auth-client'

/** Inferred Better Auth session and user types. */
export type { AuthSession, AuthUser }

/** Options for initiating Google OAuth sign-in on mobile. */
export interface GoogleSignInPayload {
  /** In-app route or deep-link destination after successful sign-in. */
  callbackURL?: string
  /** In-app route or deep-link destination when OAuth fails or is cancelled. */
  errorCallbackURL?: string
}

/** Normalized outcome of a mobile Google OAuth sign-in attempt. */
export type GoogleSignInOutcome = 'authenticated' | 'cancelled'
