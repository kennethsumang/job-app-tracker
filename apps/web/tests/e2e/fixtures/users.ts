/**
 * Deterministic test data for the E2E suite.
 *
 * These fixtures mirror the shapes returned by better-auth
 * (`GET /api/auth/get-session`, `POST /api/auth/sign-in/social`). Keeping them
 * in one module means a schema change surfaces in a single place.
 */

/** User object returned by better-auth. */
export interface MockUser {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  createdAt: string
  updatedAt: string
  /** Additional field configured in the API's better-auth instance. */
  defaultCurrency: string
}

/** Session object returned by better-auth. */
export interface MockSession {
  id: string
  token: string
  userId: string
  expiresAt: string
  createdAt: string
  updatedAt: string
  ipAddress: string
  userAgent: string
}

/** A seeded Google OAuth test account. */
export interface TestAccount {
  user: MockUser
}

/** Fixed timestamp so snapshots/assertions never depend on the wall clock. */
const CREATED_AT = '2025-01-15T08:00:00.000Z'

/**
 * Accounts available to the suite.
 *
 * - `verified` — the happy-path Google user.
 */
export const TEST_ACCOUNTS = {
  verified: {
    user: {
      id: 'usr_e2e_verified',
      name: 'Ada Lovelace',
      email: 'ada.lovelace@example.com',
      emailVerified: true,
      image: null,
      createdAt: CREATED_AT,
      updatedAt: CREATED_AT,
      defaultCurrency: 'USD',
    },
  },
} satisfies Record<string, TestAccount>

/** Builds the `session` half of the `get-session` payload for a user. */
export function buildSession(
  user: MockUser,
  token = 'mock-session-token',
): MockSession {
  return {
    id: 'ses_e2e_session',
    token,
    userId: user.id,
    expiresAt: '2030-01-15T08:00:00.000Z',
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    ipAddress: '127.0.0.1',
    userAgent: 'playwright',
  }
}
