import { useEffect, useRef } from 'react'
import { AppState, type AppStateStatus } from 'react-native'
import { useSession } from '@/features/auth/lib/auth-client'
import { useAuthStore } from '@/features/auth/store/auth.store'

const FOREGROUND_REFETCH_THROTTLE_MS = 60_000

/**
 * Hydrates and keeps the in-memory `useAuthStore` synchronized with Better
 * Auth's `useSession` hook, and revalidates the session when the app returns to
 * the foreground so revoked or expired sessions redirect cleanly to sign-in.
 */
export function useAuthSession(): { isLoading: boolean } {
  const setUser = useAuthStore((s) => s.setUser)
  const setLoading = useAuthStore((s) => s.setLoading)
  const isLoading = useAuthStore((s) => s.isLoading)

  const { data: session, isPending, refetch } = useSession()
  const lastRefetchAtRef = useRef<number>(Date.now())

  useEffect(() => {
    setUser(session?.user ?? null)
  }, [session, setUser])

  useEffect(() => {
    if (!isPending) {
      setLoading(false)
    }
  }, [isPending, setLoading])

  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState !== 'active') {
        return
      }
      const now = Date.now()
      if (now - lastRefetchAtRef.current < FOREGROUND_REFETCH_THROTTLE_MS) {
        return
      }
      lastRefetchAtRef.current = now
      void refetch()
    }

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    )
    return () => {
      subscription.remove()
    }
  }, [refetch])

  return { isLoading }
}
