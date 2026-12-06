import { expoClient } from '@better-auth/expo/client'
import { inferAdditionalFields } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import * as WebBrowser from 'expo-web-browser'
import { env } from '@/lib/env'
import { secureStorage } from './secure-storage'

// Ensures any in-progress web auth redirect completes cleanly on web targets.
WebBrowser.maybeCompleteAuthSession()

/**
 * Better Auth client configured for Expo / React Native.
 *
 * Communicates with the NestJS API's `/api/auth/*` endpoints over HTTPS (in
 * production) and persists signed session cookies in `expo-secure-store`.
 */
export const authClient = createAuthClient({
  baseURL: env.apiUrl,
  plugins: [
    expoClient({
      scheme: env.appScheme,
      storagePrefix: env.appScheme,
      storage: secureStorage,
    }),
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
