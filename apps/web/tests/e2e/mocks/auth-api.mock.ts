import type { Page, Route } from '@playwright/test'
import { buildSession, type MockUser, TEST_ACCOUNTS } from '../fixtures/users'
import {
  corsHeaders,
  delay,
  fulfillCorsPreflight,
  fulfillJson,
  readJsonBody,
  requestPath,
} from './http'

/**
 * In-browser mock of the better-auth endpoints mounted by the NestJS API at
 * `/api/auth/*`.
 *
 * The mock is stateful: a successful Google social sign-in flips the mocked
 * session and returns `{ url: callbackURL, redirect: true }` so Better Auth's
 * browser client navigates straight to `callbackURL`, where `get-session`
 * resolves the authenticated user.
 *
 * Endpoints covered:
 * - `GET  /api/auth/get-session`    → `{ session, user }` or `null`
 * - `POST /api/auth/sign-in/social` → success redirect or a configurable failure
 * - `POST /api/auth/sign-out`       → `{ success: true }` and clears the session
 */

/** Outcomes for `POST /api/auth/sign-in/social`. */
export type SignInOutcome =
  | { outcome: 'success'; user?: MockUser }
  | { outcome: 'oauth-error'; error: string }
  | { outcome: 'rate-limited' }
  | { outcome: 'server-error' }
  | { outcome: 'network-error' }
  | { outcome: 'not-found' }
  | { outcome: 'invalid-api-html' }

/** Body the better-auth client sends to `sign-in/social`. */
export interface SocialSignInPayload {
  provider: string
  callbackURL?: string
  errorCallbackURL?: string
}

/** Captured social sign-in call, used to assert what the UI actually sent. */
export interface RecordedSignIn {
  payload: SocialSignInPayload
  at: number
}

export interface AuthApiMockOptions {
  /** Pre-authenticated user, i.e. an existing valid cookie session. */
  authenticatedAs?: MockUser | null
  /** Default sign-in outcome (success unless overridden per test). */
  signIn?: SignInOutcome
  /** Artificial latency for `sign-in/social`, to observe pending UI. */
  signInLatencyMs?: number
  /** Artificial latency for `get-session`, to observe the loading screen. */
  getSessionLatencyMs?: number
}

export class AuthApiMock {
  private readonly page: Page
  private sessionUser: MockUser | null
  private signInOutcome: SignInOutcome
  private signInLatencyMs: number
  private getSessionLatencyMs: number

  /** Every social sign-in request that reached the mock, in order. */
  readonly signInRequests: RecordedSignIn[] = []

  /** Number of sign-out calls. */
  signOutCalls = 0

  /** Number of `get-session` probes (bootstrap + reloads). */
  getSessionCalls = 0

  /** Requests no mock handled — surfaces contract drift immediately. */
  readonly unhandledRequests: string[] = []

  constructor(page: Page, options: AuthApiMockOptions = {}) {
    this.page = page
    this.sessionUser = options.authenticatedAs ?? null
    this.signInOutcome = options.signIn ?? { outcome: 'success' }
    this.signInLatencyMs = options.signInLatencyMs ?? 0
    this.getSessionLatencyMs = options.getSessionLatencyMs ?? 0
  }

  /** Registers the route handlers. Must run before the first navigation. */
  async install(): Promise<void> {
    await this.page.route('**/api/auth/**', (route) =>
      route.request().method() === 'OPTIONS'
        ? fulfillCorsPreflight(route)
        : this.handle(route),
    )
  }

  /** Exposes an authenticated session to the app. */
  authenticateAs(user: MockUser = TEST_ACCOUNTS.verified.user): void {
    this.sessionUser = user
  }

  /** Clears the mocked session (what a real sign-out does). */
  clearSession(): void {
    this.sessionUser = null
  }

  /** Overrides the next social sign-in responses, optionally adding latency. */
  respondWith(
    outcome: SignInOutcome,
    options: { latencyMs?: number } = {},
  ): void {
    this.signInOutcome = outcome
    if (options.latencyMs !== undefined) {
      this.signInLatencyMs = options.latencyMs
    }
  }

  /** Adds latency to the bootstrap `get-session` probe. */
  setSessionLatency(latencyMs: number): void {
    this.getSessionLatencyMs = latencyMs
  }

  /** Most recent sign-in request, for payload assertions. */
  get lastSignInRequest(): RecordedSignIn | undefined {
    return this.signInRequests.at(-1)
  }

  private async handle(route: Route): Promise<void> {
    const path = requestPath(route)
    const endpoint = path.replace(/^\/api\/auth/, '')
    const method = route.request().method()

    switch (`${method} ${endpoint}`) {
      case 'GET /get-session':
        await this.handleGetSession(route)
        return
      case 'POST /sign-in/social':
        await this.handleSocialSignIn(route)
        return
      case 'POST /sign-out':
        this.signOutCalls += 1
        this.sessionUser = null
        await fulfillJson(route, 200, { success: true })
        return
      default:
        this.unhandledRequests.push(`${method} ${path}`)
        await fulfillJson(route, 501, {
          message: `No auth mock registered for ${method} ${path}`,
        })
    }
  }

  private async handleGetSession(route: Route): Promise<void> {
    this.getSessionCalls += 1

    if (this.getSessionLatencyMs > 0) {
      await delay(this.getSessionLatencyMs)
    }

    if (!this.sessionUser) {
      await fulfillJson(route, 200, null)
      return
    }

    await fulfillJson(route, 200, {
      session: buildSession(this.sessionUser),
      user: this.sessionUser,
    })
  }

  private async handleSocialSignIn(route: Route): Promise<void> {
    const payload = readJsonBody<SocialSignInPayload>(route)
    this.signInRequests.push({
      payload,
      at: Date.now(),
    })

    if (this.signInLatencyMs > 0) {
      await delay(this.signInLatencyMs)
    }

    const outcome = this.signInOutcome

    switch (outcome.outcome) {
      case 'success': {
        const user =
          outcome.user ?? this.sessionUser ?? TEST_ACCOUNTS.verified.user
        this.sessionUser = user
        const session = buildSession(user)
        const redirectUrl = payload.callbackURL ?? '/app'

        await fulfillJson(
          route,
          200,
          {
            redirect: true,
            url: redirectUrl,
          },
          {
            'set-cookie': `better-auth.session_token=${session.token}; Path=/; HttpOnly; SameSite=Lax`,
          },
        )
        return
      }
      case 'oauth-error': {
        const base = payload.errorCallbackURL ?? '/'
        const separator = base.includes('?') ? '&' : '?'
        await fulfillJson(route, 200, {
          redirect: true,
          url: `${base}${separator}error=${encodeURIComponent(outcome.error)}`,
        })
        return
      }
      case 'rate-limited':
        await fulfillJson(route, 429, {
          message: 'Too many requests. Please try again later.',
        })
        return
      case 'server-error':
        await fulfillJson(route, 500, { message: 'Internal server error' })
        return
      case 'network-error':
        await route.abort('connectionrefused')
        return
      case 'not-found':
        await fulfillJson(route, 404, { message: 'Not Found' })
        return
      case 'invalid-api-html':
        await route.fulfill({
          status: 200,
          headers: corsHeaders(route),
          contentType: 'text/html',
          body: '<!doctype html><html><body>Wrong Server</body></html>',
        })
        return
      default:
        /* c8 ignore next -- exhaustive guard, unreachable by typing */
        await fulfillJson(route, 500, { message: 'Unhandled mock outcome' })
    }
  }
}
