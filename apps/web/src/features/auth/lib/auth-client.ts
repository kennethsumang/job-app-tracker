import { inferAdditionalFields } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import { resolveEffectiveAuthUrl } from '@/lib/api-server'

const customAuthFetch: typeof fetch = (input, init) => {
  if (typeof input === 'string') {
    return fetch(resolveEffectiveAuthUrl(input), init)
  }
  if (input instanceof URL) {
    return fetch(resolveEffectiveAuthUrl(input.toString()), init)
  }
  return fetch(input, init)
}

/**
 * Better Auth client.
 *
 * The auth server lives in the API repository (job-app-tracker-api) and is
 * reached over HTTP only — no API source files are referenced here. Requests
 * go to this app's own `/api/auth/*` path:
 *
 * - In development, Vite proxies that path to the NestJS API (see
 *   `server.proxy` in `vite.config.ts`).
 * - In production, the deployment must expose the same reverse proxy, or the
 *   client must be pointed at the API with an explicit `baseURL`.
 *
 * Because requests are same-origin from the browser's perspective, the session
 * cookie is set on this app's origin and sent back through the proxy.
 *
 * `baseURL: ""` falls back to `/api/auth` (better-auth's same-domain default).
 */
export const authClient = createAuthClient({
  baseURL: '',
  fetchOptions: {
    customFetchImpl: customAuthFetch,
  },
  plugins: [
    // Mirrors the API's `user.additionalFields.defaultCurrency` so the field
    // is present in the inferred session/user types. This is a client-side
    // type declaration only — the field is server-owned (`input: false`).
    inferAdditionalFields({
      user: {
        defaultCurrency: { type: 'string', required: false },
      },
    }),
  ],
})

export type AuthSession = typeof authClient.$Infer.Session
export type AuthUser = AuthSession['user']

export const { useSession } = authClient

/**
 * Clears Better Auth's cached session atom immediately and triggers a fresh
 * session fetch against the currently configured API server.
 *
 * Clearing `data` before notifying `$sessionSignal` guarantees that an
 * unreachable or erroring new server can never resurrect the previous server's
 * cached session in memory.
 */
export function refreshAuthClientSession(): void {
  const sessionAtom = authClient.$store.atoms.session
  if (sessionAtom) {
    const current = sessionAtom.get()
    sessionAtom.set({
      ...current,
      data: null,
      error: null,
      isPending: false,
      isRefetching: false,
    })
  }
  authClient.$store.notify('$sessionSignal')
}

/**
 * Issues a best-effort sign-out request against a specific API server origin
 * (or the default same-origin `/api` proxy when `origin` is `null`).
 *
 * Used when switching away from an authenticated server so its session cookie
 * is revoked even after the stored server URL has already changed. Failures
 * are swallowed so switching away from an unreachable server is never blocked.
 */
export async function signOutFromApiServer(
  origin: string | null,
): Promise<void> {
  const url = origin ? `${origin}/api/auth/sign-out` : '/api/auth/sign-out'
  try {
    await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: '{}',
    })
  } catch {
    // Best-effort: never block switching away from an unreachable server.
  }
}
