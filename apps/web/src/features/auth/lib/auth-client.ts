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
 * Triggers Better Auth's session atom to re-fetch against the currently
 * configured API server after the server setting changes.
 */
export function refreshAuthClientSession(): void {
  authClient.$store.notify('$sessionSignal')
}
