import { useCallback, useSyncExternalStore } from 'react'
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
 * Changing or resetting the API server notifies `subscribeApiServerUrl`
 * listeners, which triggers the app-level reset in `AuthProvider` to sign out
 * of the previous server, clear TanStack Query caches and client stores, and
 * re-evaluate the Better Auth session against the newly selected backend.
 */
export function useApiServer() {
  const customApiServerUrl = useSyncExternalStore(
    subscribeApiServerUrl,
    getStoredApiServerUrl,
    getServerSnapshot,
  )

  const saveApiServer = useCallback((rawUrl: string): string => {
    return setStoredApiServerUrl(rawUrl)
  }, [])

  const resetApiServer = useCallback((): void => {
    clearStoredApiServerUrl()
  }, [])

  return {
    customApiServerUrl,
    saveApiServer,
    resetApiServer,
  }
}
