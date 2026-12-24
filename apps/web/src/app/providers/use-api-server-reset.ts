import type { QueryClient } from '@tanstack/react-query'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useApplicationFiltersStore } from '@/features/app/features/applications/store/application-filters.store'
import {
  refreshAuthClientSession,
  signOutFromApiServer,
} from '@/features/auth/lib/auth-client'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { getStoredApiServerUrl, subscribeApiServerUrl } from '@/lib/api-server'

/**
 * Resets all client-side auth state, cached queries, and user-scoped stores
 * when the active API server changes.
 *
 * If the user was authenticated on `previousOrigin`, a best-effort sign-out
 * request is dispatched to that origin so its session cookie is revoked.
 */
export function resetClientStateForApiServerChange(
  queryClient: QueryClient,
  previousOrigin: string | null,
): void {
  if (useAuthStore.getState().isAuthenticated) {
    void signOutFromApiServer(previousOrigin)
  }

  void queryClient.cancelQueries()
  queryClient.clear()
  useAuthStore.getState().clearSession()
  useApplicationFiltersStore.getState().resetFilters()
  refreshAuthClientSession()
}

/**
 * Subscribes to API server URL changes (same-tab updates and cross-tab
 * `storage` events) and resets client-side cached data and session state
 * whenever the effective server origin changes.
 */
export function useApiServerReset(): void {
  const queryClient = useQueryClient()
  const previousOriginRef = useRef<string | null>(getStoredApiServerUrl())

  useEffect(() => {
    previousOriginRef.current = getStoredApiServerUrl()

    return subscribeApiServerUrl(() => {
      const nextOrigin = getStoredApiServerUrl()
      if (nextOrigin === previousOriginRef.current) {
        return
      }

      const previousOrigin = previousOriginRef.current
      previousOriginRef.current = nextOrigin
      resetClientStateForApiServerChange(queryClient, previousOrigin)
    })
  }, [queryClient])
}
