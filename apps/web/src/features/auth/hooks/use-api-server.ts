import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useSyncExternalStore } from 'react'
import { refreshAuthClientSession } from '@/features/auth/lib/auth-client'
import { useAuthStore } from '@/features/auth/store/auth.store'
import {
  clearStoredApiServerUrl,
  getStoredApiServerUrl,
  setStoredApiServerUrl,
  subscribeApiServerUrl,
} from '@/lib/api-server'

function getServerSnapshot(): string | null {
  return null
}

/**
 * Reactive hook for reading and updating the persisted custom API server URL.
 *
 * Changing or resetting the API server clears TanStack Query caches and
 * prompts Better Auth to re-evaluate the session against the newly selected
 * backend so data and session state never leak across servers.
 */
export function useApiServer() {
  const queryClient = useQueryClient()
  const setUser = useAuthStore((s) => s.setUser)

  const customApiServerUrl = useSyncExternalStore(
    subscribeApiServerUrl,
    getStoredApiServerUrl,
    getServerSnapshot,
  )

  const saveApiServer = useCallback(
    (rawUrl: string): string => {
      const previous = getStoredApiServerUrl()
      const normalized = setStoredApiServerUrl(rawUrl)

      if (previous !== normalized) {
        queryClient.clear()
        setUser(null)
        refreshAuthClientSession()
      }

      return normalized
    },
    [queryClient, setUser],
  )

  const resetApiServer = useCallback((): void => {
    const previous = getStoredApiServerUrl()
    clearStoredApiServerUrl()

    if (previous !== null) {
      queryClient.clear()
      setUser(null)
      refreshAuthClientSession()
    }
  }, [queryClient, setUser])

  return {
    customApiServerUrl,
    saveApiServer,
    resetApiServer,
  }
}
