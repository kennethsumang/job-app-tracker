import { useCallback, useRef, useState } from 'react'
import { AuthService } from '@/features/auth/services/auth.service'
import { useAuthStore } from '@/features/auth/store/auth.store'
import type {
  GoogleSignInOutcome,
  GoogleSignInPayload,
} from '@/features/auth/types'

const defaultAuthService = new AuthService()

/**
 * Initiates Google OAuth 2.0 sign-in via Better Auth with a synchronous
 * in-flight lock so rapid double-taps cannot open duplicate system browsers.
 */
export function useGoogleSignIn(authService: AuthService = defaultAuthService) {
  const [isPending, setIsPending] = useState(false)
  const inFlightRef = useRef(false)
  const setUser = useAuthStore((s) => s.setUser)

  const signIn = useCallback(
    async (payload?: GoogleSignInPayload): Promise<GoogleSignInOutcome> => {
      if (inFlightRef.current) {
        return 'cancelled'
      }

      inFlightRef.current = true
      setIsPending(true)
      try {
        const outcome = await authService.signInWithGoogle(payload)
        if (outcome === 'authenticated') {
          const user = await authService.getCurrentUser()
          setUser(user)
        }
        return outcome
      } finally {
        inFlightRef.current = false
        setIsPending(false)
      }
    },
    [authService, setUser],
  )

  return { signIn, isPending }
}

/**
 * Signs the current user out on the server and clears local auth state and
 * SecureStore tokens.
 */
export function useSignOut(authService: AuthService = defaultAuthService) {
  const [isPending, setIsPending] = useState(false)
  const clearSession = useAuthStore((s) => s.clearSession)

  const signOut = useCallback(async (): Promise<void> => {
    setIsPending(true)
    try {
      await authService.signOut()
    } finally {
      clearSession()
      setIsPending(false)
    }
  }, [authService, clearSession])

  return { signOut, isPending }
}
