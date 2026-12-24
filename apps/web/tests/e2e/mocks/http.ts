import type { Route } from '@playwright/test'

/**
 * Shared helpers for the in-browser API mocks.
 *
 * The real API is a NestJS service that wraps every successful response in a
 * `{ data, meta }` envelope and every failure in `{ error, meta }`. The mocks
 * reproduce those contracts exactly so the production client code runs
 * unmodified.
 */

/** `ResponseInterceptor` envelope used by the NestJS API. */
export interface ApiEnvelope<T> {
  data: T
  meta: Record<string, unknown>
}

/** `HttpExceptionFilter` body used by the NestJS API. */
export interface ApiErrorBody {
  error: {
    code: number
    message: string
    details?: ReadonlyArray<{ field: string; message: string }>
  }
  meta: { timestamp: string }
}

/**
 * Returns credentialed CORS headers matching `apps/api/src/main.ts` when a
 * mocked request targets a different origin than the web app.
 */
export function corsHeaders(route: Route): Record<string, string> {
  const origin = route.request().headers().origin
  if (!origin) return {}

  try {
    if (new URL(route.request().url()).origin === origin) {
      return {}
    }
  } catch {
    return {}
  }

  return {
    'access-control-allow-origin': origin,
    'access-control-allow-credentials': 'true',
    'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'access-control-allow-headers':
      'Content-Type, X-Api-Version, Authorization',
    vary: 'Origin',
  }
}

/** Responds to a browser CORS preflight request with 204 and CORS headers. */
export async function fulfillCorsPreflight(route: Route): Promise<void> {
  await route.fulfill({
    status: 204,
    headers: corsHeaders(route),
  })
}

/**
 * Fulfils a request with JSON. `null` is a legitimate body: better-auth returns
 * a literal `null` from `GET /api/auth/get-session` for anonymous visitors.
 */
export async function fulfillJson(
  route: Route,
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): Promise<void> {
  await route.fulfill({
    status,
    headers: {
      ...corsHeaders(route),
      'content-type': 'application/json; charset=utf-8',
      ...headers,
    },
    body: JSON.stringify(body),
  })
}

/** Fulfils a request with the `{ data, meta }` envelope of the NestJS API. */
export async function fulfillEnvelope<T>(
  route: Route,
  data: T,
  status = 200,
): Promise<void> {
  const body: ApiEnvelope<T> = {
    data,
    meta: { timestamp: new Date().toISOString() },
  }
  await fulfillJson(route, status, body)
}

/** Fulfils a request with the `{ error, meta }` body of the NestJS API. */
export async function fulfillApiError(
  route: Route,
  status: number,
  message: string,
): Promise<void> {
  const body: ApiErrorBody = {
    error: { code: status, message },
    meta: { timestamp: new Date().toISOString() },
  }
  await fulfillJson(route, status, body)
}

/** Reads (and parses) the JSON request body. Returns `{}` for bodyless calls. */
export function readJsonBody<T>(route: Route): T {
  const raw = route.request().postData()
  return (raw ? JSON.parse(raw) : {}) as T
}

/** Pathname of the intercepted request, e.g. `/api/auth/sign-in/social`. */
export function requestPath(route: Route): string {
  return new URL(route.request().url()).pathname
}

/** Resolves after `ms`, keeping the request "in flight" for loading states. */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
