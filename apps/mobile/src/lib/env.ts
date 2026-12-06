/**
 * Runtime validation for public Expo environment variables.
 *
 * Security notes:
 * - Only `EXPO_PUBLIC_*` values are embedded in the mobile bundle; secrets
 *   (GOOGLE_CLIENT_SECRET, BETTER_AUTH_SECRET) stay exclusively on the API.
 * - Production builds (`!isDev`) refuse plain `http://` API URLs to prevent
 *   cleartext session cookie transmission over untrusted networks.
 */

const RESERVED_SCHEMES = new Set([
  'http',
  'https',
  'exp',
  'ws',
  'wss',
  'javascript',
  'data',
  'file',
])

export interface MobileEnv {
  apiUrl: string
  appScheme: string
}

export function resolveMobileEnv(
  rawEnv: Record<string, string | undefined>,
  isDev: boolean,
): MobileEnv {
  const rawApiUrl = rawEnv.EXPO_PUBLIC_API_URL?.trim()
  const apiUrlInput =
    rawApiUrl && rawApiUrl.length > 0
      ? rawApiUrl
      : isDev
        ? 'http://localhost:3000'
        : ''

  if (!apiUrlInput) {
    throw new Error(
      'Missing required EXPO_PUBLIC_API_URL environment variable for production build.',
    )
  }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(apiUrlInput)
  } catch {
    throw new Error(
      `Invalid EXPO_PUBLIC_API_URL: expected a valid URL, received ${JSON.stringify(apiUrlInput)}.`,
    )
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error(
      `Invalid EXPO_PUBLIC_API_URL: protocol must be http:// or https://, received ${JSON.stringify(parsedUrl.protocol)}.`,
    )
  }

  if (!isDev && parsedUrl.protocol !== 'https:') {
    throw new Error(
      'Invalid EXPO_PUBLIC_API_URL: production mobile builds must use https://.',
    )
  }

  const normalizedApiUrl = apiUrlInput.replace(/\/+$/, '')

  const rawScheme = rawEnv.EXPO_PUBLIC_APP_SCHEME?.trim().toLowerCase()
  const appScheme =
    rawScheme && rawScheme.length > 0 ? rawScheme : 'jobapptracker'

  if (
    !/^[a-z][a-z0-9+.-]*$/.test(appScheme) ||
    RESERVED_SCHEMES.has(appScheme)
  ) {
    throw new Error(
      `Invalid EXPO_PUBLIC_APP_SCHEME: expected a custom RFC 3986 URI scheme, received ${JSON.stringify(rawScheme)}.`,
    )
  }

  return {
    apiUrl: normalizedApiUrl,
    appScheme,
  }
}

const isDevRuntime =
  typeof __DEV__ !== 'undefined'
    ? __DEV__
    : process.env.NODE_ENV !== 'production'

export const env: MobileEnv = resolveMobileEnv(
  {
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_APP_SCHEME: process.env.EXPO_PUBLIC_APP_SCHEME,
  },
  isDevRuntime,
)
