import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AuthService } from '@/features/auth/services/auth.service'
import { useAuthStore } from '@/features/auth/store/auth.store'
import type { GoogleSignInPayload } from '@/features/auth/types'

const authService = new AuthService()

/** Initiates Google OAuth sign-in via Better Auth. */
export function useGoogleSignIn() {
  return useMutation<void, Error, GoogleSignInPayload | undefined>({
    mutationFn: async (payload) => {
      await authService.signInWithGoogle(payload)
    },
    throwOnError: false,
  })
}

/** Signs the current user out and clears cached queries. */
export function useSignOut() {
  const clearSession = useAuthStore((s) => s.clearSession)
  const queryClient = useQueryClient()

  return useMutation<void, Error>({
    mutationFn: async () => {
      await authService.signOut()
    },
    onSuccess: () => {
      clearSession()
      queryClient.removeQueries()
    },
    throwOnError: false,
  })
}
