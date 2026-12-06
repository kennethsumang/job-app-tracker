import { Platform } from 'react-native'
import { authClient } from '@/features/auth/lib/auth-client'
import { clearAuthStorage } from '@/features/auth/lib/secure-storage'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { env } from '@/lib/env'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export interface ApiRequestOptions
  extends Omit<RequestInit, 'body' | 'headers'> {
  body?: unknown
  headers?: Record<string, string>
}

/**
 * Authenticated HTTP client for NestJS `/api/*` feature endpoints.
 *
 * Security behaviors:
 * - Always attaches `X-Api-Version: 1` (required by NestJS header versioning).
 * - On native platforms, sets `credentials: 'omit'` and explicitly forwards
 *   `Cookie: authClient.getCookie()` from `expo-secure-store` so OS cookie jars
 *   cannot leak stale cookies across sessions.
 * - On `401 Unauthorized`, clears in-memory auth state and SecureStore keys so
 *   `<Stack.Protected>` immediately returns the user to the sign-in screen.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const url = `${env.apiUrl}/api${normalizedPath}`

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Api-Version': '1',
    ...options.headers,
  }

  if (options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  if (Platform.OS !== 'web') {
    const cookie = await authClient.getCookie()
    if (cookie) {
      headers.Cookie = cookie
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: Platform.OS === 'web' ? 'include' : 'omit',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  if (response.status === 401) {
    useAuthStore.getState().clearSession()
    await clearAuthStorage(env.appScheme)
    throw new ApiError(401, 'Your session has expired. Please sign in again.')
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`
    try {
      const payload = (await response.json()) as {
        error?: { message?: string }
        message?: string
      }
      message = payload.error?.message ?? payload.message ?? message
    } catch {
      // Non-JSON error response; keep status message.
    }
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}
