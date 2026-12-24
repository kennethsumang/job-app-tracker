/**
 * Persistent custom API server configuration for the React web application.
 *
 * Security & privacy invariants:
 * - Only `https:` origins are accepted for remote servers.
 * - `http:` is permitted strictly for local/loopback development hosts
 *   (`localhost`, `127.0.0.1`, `[::1]`, `10.0.2.2`).
 * - Embedded credentials, query strings, fragments, and non-API subpaths are
 *   rejected so credentials are never persisted in plaintext storage and
 *   endpoint path joining stays predictable.
 * - Persisted values are re-validated on every read to defend against tampered
 *   `localStorage` entries.
 * - Connection checks run only on explicit user action, send `credentials:
 *   "omit"`, disallow redirects, and verify the API's `{ data, meta }` JSON
 *   envelope.
 *
 * Keep this module free of `import.meta` so Jest's CommonJS transform can test
 * it directly.
 */

export const API_SERVER_STORAGE_KEY = 'job-app-tracker.api-server-url'

const DEFAULT_API_BASE_PATH = '/api'
const MAX_API_SERVER_URL_LENGTH = 512
const DEFAULT_CONNECTION_TEST_TIMEOUT_MS = 5_000

const ALLOWED_HTTP_LOCAL_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '[::1]',
  '::1',
  '10.0.2.2',
])

function hasControlOrWhitespace(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.codePointAt(i) ?? 0
    if (code <= 0x1f || code === 0x7f || /\s/.test(value[i] ?? '')) {
      return true
    }
  }
  return false
}

export type ApiServerUrlValidationErrorCode =
  | 'empty'
  | 'too_long'
  | 'invalid_url'
  | 'invalid_protocol'
  | 'insecure_http'
  | 'credentials_not_allowed'
  | 'query_or_hash_not_allowed'
  | 'path_not_allowed'

export type ApiServerUrlValidationResult =
  | { valid: true; normalizedUrl: string; errorCode: null }
  | {
      valid: false
      normalizedUrl: null
      errorCode: ApiServerUrlValidationErrorCode
    }

export class ApiServerUrlValidationError extends Error {
  readonly code: ApiServerUrlValidationErrorCode

  constructor(code: ApiServerUrlValidationErrorCode) {
    super(`Invalid API server URL: ${code}`)
    this.name = 'ApiServerUrlValidationError'
    this.code = code
  }
}

export type ApiServerConnectionErrorCode =
  | 'unreachable'
  | 'timeout'
  | 'invalid_response'
  | 'cancelled'

export class ApiServerConnectionError extends Error {
  readonly code: ApiServerConnectionErrorCode

  constructor(
    code: ApiServerConnectionErrorCode,
    options?: { cause?: unknown },
  ) {
    super(`API server connection check failed: ${code}`, options)
    this.name = 'ApiServerConnectionError'
    this.code = code
  }
}

/**
 * In-memory fallback used when `localStorage` is unavailable (e.g. private
 * browsing restrictions or non-DOM test environments).
 */
let inMemoryOverride: string | null = null
const listeners = new Set<() => void>()

function stripTrailingSlashes(value: string): string {
  let end = value.length
  while (end > 0 && value.codePointAt(end - 1) === 47 /* "/" */) {
    end -= 1
  }
  return value.slice(0, end)
}

function isAllowedHttpLocalHost(hostname: string): boolean {
  return ALLOWED_HTTP_LOCAL_HOSTS.has(hostname.toLowerCase())
}

function invalidUrl(
  errorCode: ApiServerUrlValidationErrorCode,
): ApiServerUrlValidationResult {
  return { valid: false, normalizedUrl: null, errorCode }
}

function validateParsedApiServerUrl(parsed: URL): ApiServerUrlValidationResult {
  const protocol = parsed.protocol.toLowerCase()
  if (protocol !== 'https:' && protocol !== 'http:') {
    return invalidUrl('invalid_protocol')
  }

  if (!parsed.hostname || parsed.origin === 'null') {
    return invalidUrl('invalid_url')
  }

  if (parsed.username !== '' || parsed.password !== '') {
    return invalidUrl('credentials_not_allowed')
  }

  if (parsed.search !== '' || parsed.hash !== '') {
    return invalidUrl('query_or_hash_not_allowed')
  }

  const normalizedPathname = stripTrailingSlashes(parsed.pathname)
  if (normalizedPathname !== '' && normalizedPathname !== '/api') {
    return invalidUrl('path_not_allowed')
  }

  if (protocol === 'http:' && !isAllowedHttpLocalHost(parsed.hostname)) {
    return invalidUrl('insecure_http')
  }

  return {
    valid: true,
    normalizedUrl: parsed.origin,
    errorCode: null,
  }
}

/**
 * Validates and normalizes a user-supplied API server URL to its canonical
 * origin (`scheme://host[:port]`).
 *
 * Trailing slashes and a redundant `/api` suffix are forgivingly normalized
 * (e.g. `https://api.example.com/api/` -> `https://api.example.com`).
 */
export function validateAndNormalizeApiServerUrl(
  raw: string,
): ApiServerUrlValidationResult {
  const trimmed = raw.trim()
  if (!trimmed) {
    return invalidUrl('empty')
  }

  if (trimmed.length > MAX_API_SERVER_URL_LENGTH) {
    return invalidUrl('too_long')
  }

  if (hasControlOrWhitespace(trimmed)) {
    return invalidUrl('invalid_url')
  }

  try {
    return validateParsedApiServerUrl(new URL(trimmed))
  } catch {
    return invalidUrl('invalid_url')
  }
}

function tryReadStorage(): { available: boolean; value: string | null } {
  if (typeof window === 'undefined') {
    return { available: false, value: null }
  }

  try {
    return {
      available: true,
      value: window.localStorage.getItem(API_SERVER_STORAGE_KEY),
    }
  } catch {
    return { available: false, value: null }
  }
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener()
  }
}

/**
 * Returns the validated custom API server origin, or `null` when the default
 * same-origin `/api` proxy should be used.
 */
export function getStoredApiServerUrl(): string | null {
  const storage = tryReadStorage()
  const raw = storage.available ? storage.value : inMemoryOverride
  if (!raw) return null

  const validated = validateAndNormalizeApiServerUrl(raw)
  return validated.valid ? validated.normalizedUrl : null
}

/**
 * Validates, normalizes, and persists a custom API server URL indefinitely
 * until changed or reset.
 */
export function setStoredApiServerUrl(raw: string): string {
  const validated = validateAndNormalizeApiServerUrl(raw)
  if (!validated.valid) {
    throw new ApiServerUrlValidationError(validated.errorCode)
  }

  inMemoryOverride = validated.normalizedUrl

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        API_SERVER_STORAGE_KEY,
        validated.normalizedUrl,
      )
    } catch {
      // Fall back to in-memory override when localStorage is unavailable.
    }
  }

  notifyListeners()
  return validated.normalizedUrl
}

/**
 * Removes any persisted custom API server URL, restoring the default server.
 */
export function clearStoredApiServerUrl(): void {
  inMemoryOverride = null

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(API_SERVER_STORAGE_KEY)
    } catch {
      // Ignore restricted storage errors.
    }
  }

  notifyListeners()
}

/**
 * Subscribes to API server URL changes from both the current tab and other
 * browser tabs via `window` `storage` events (compatible with
 * `useSyncExternalStore`).
 */
export function subscribeApiServerUrl(listener: () => void): () => void {
  listeners.add(listener)

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === API_SERVER_STORAGE_KEY) {
      listener()
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage)
  }

  return () => {
    listeners.delete(listener)
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage)
    }
  }
}

/**
 * Resolves the effective REST API base URL for `api.library.ts`:
 * `<customOrigin>/api` when a custom server is set, otherwise `/api`.
 */
export function resolveEffectiveApiBaseUrl(): string {
  const customOrigin = getStoredApiServerUrl()
  return customOrigin
    ? `${customOrigin}${DEFAULT_API_BASE_PATH}`
    : DEFAULT_API_BASE_PATH
}

/**
 * Returns the human-readable API URL currently in effect for read-only display
 * in Settings: the saved custom server origin when set, or the resolved
 * same-origin `/api` URL when using the default server.
 */
export function getDisplayApiServerUrl(): string {
  const customOrigin = getStoredApiServerUrl()
  if (customOrigin) return customOrigin
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${DEFAULT_API_BASE_PATH}`
  }
  return DEFAULT_API_BASE_PATH
}

/**
 * Resolves a Better Auth request URL.
 *
 * Handles both relative `/api/auth*` paths and absolute same-origin
 * `<window.location.origin>/api/auth*` URLs (which `better-auth`'s browser
 * `getBaseURL()` produces when `baseURL: ""` is configured).
 */
export function resolveEffectiveAuthUrl(input: string): string {
  const customOrigin = getStoredApiServerUrl()
  if (!customOrigin) return input

  if (input.startsWith('/') && !input.startsWith('//')) {
    return `${customOrigin}${input}`
  }

  try {
    const parsed = new URL(input)
    const isSameBrowserOrigin =
      typeof window === 'undefined' || parsed.origin === window.location.origin
    if (isSameBrowserOrigin && parsed.pathname.startsWith('/api/auth')) {
      return `${customOrigin}${parsed.pathname}${parsed.search}${parsed.hash}`
    }
  } catch {
    // Leave unparseable inputs untouched.
  }

  return input
}

function isApiEnvelope(value: unknown): boolean {
  return (
    value !== null &&
    typeof value === 'object' &&
    'data' in value &&
    'meta' in value
  )
}

function createProbeAbortScope(
  callerSignal: AbortSignal | undefined,
  timeoutMs: number,
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController()
  const timer =
    timeoutMs > 0
      ? setTimeout(
          () =>
            controller.abort(
              new DOMException(
                `Connection check timed out after ${timeoutMs} ms`,
                'TimeoutError',
              ),
            ),
          timeoutMs,
        )
      : undefined

  const onAbort = () => controller.abort(callerSignal?.reason)
  if (callerSignal?.aborted) {
    controller.abort(callerSignal.reason)
  } else {
    callerSignal?.addEventListener('abort', onAbort, { once: true })
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      if (timer !== undefined) clearTimeout(timer)
      callerSignal?.removeEventListener('abort', onAbort)
    },
  }
}

async function assertValidApiProbeResponse(response: Response): Promise<void> {
  if (
    response.status === 502 ||
    response.status === 503 ||
    response.status === 504
  ) {
    throw new ApiServerConnectionError('unreachable')
  }
  if (!response.ok) {
    throw new ApiServerConnectionError('invalid_response')
  }

  const text = await response.text()
  let parsed: unknown
  try {
    parsed = JSON.parse(text) as unknown
  } catch {
    throw new ApiServerConnectionError('invalid_response')
  }

  if (!isApiEnvelope(parsed)) {
    throw new ApiServerConnectionError('invalid_response')
  }
}

function normalizeProbeError(error: unknown, signal: AbortSignal): Error {
  if (
    error instanceof ApiServerConnectionError ||
    error instanceof ApiServerUrlValidationError
  ) {
    return error
  }

  if (
    error instanceof DOMException &&
    (error.name === 'AbortError' || error.name === 'TimeoutError')
  ) {
    const timedOut =
      signal.reason instanceof DOMException &&
      signal.reason.name === 'TimeoutError'
    return new ApiServerConnectionError(timedOut ? 'timeout' : 'cancelled', {
      cause: error,
    })
  }

  return new ApiServerConnectionError('unreachable', { cause: error })
}

/**
 * Probes `GET <origin>/api` without credentials or redirects to verify that
 * the candidate URL hosts a reachable Job App Tracker API instance.
 */
export async function testApiServerConnection(
  rawUrl: string,
  options: { signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<string> {
  const validated = validateAndNormalizeApiServerUrl(rawUrl)
  if (!validated.valid) {
    throw new ApiServerUrlValidationError(validated.errorCode)
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_CONNECTION_TEST_TIMEOUT_MS
  const scope = createProbeAbortScope(options.signal, timeoutMs)

  try {
    const response = await fetch(
      `${validated.normalizedUrl}${DEFAULT_API_BASE_PATH}`,
      {
        method: 'GET',
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
        headers: {
          Accept: 'application/json',
        },
        signal: scope.signal,
      },
    )

    await assertValidApiProbeResponse(response)
    return validated.normalizedUrl
  } catch (error) {
    throw normalizeProbeError(error, scope.signal)
  } finally {
    scope.cleanup()
  }
}
