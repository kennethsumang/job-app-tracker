import { expect, test } from '../../../fixtures'
import { TEST_ACCOUNTS } from '../../../fixtures/users'
import type { SignInOutcome } from '../../../mocks/auth-api.mock'

/**
 * Error paths for the Google Sign-in screen.
 */

interface FailureScenario {
  name: string
  response: SignInOutcome
  message: string
}

const FAILURE_SCENARIOS = [
  {
    name: 'rate limiting',
    response: { outcome: 'rate-limited' },
    message: 'Too many attempts. Please try again later.',
  },
  {
    name: 'a server error',
    response: { outcome: 'server-error' },
    message: 'An unexpected error occurred. Please try again.',
  },
  {
    name: 'a network failure',
    response: { outcome: 'network-error' },
    message:
      'Unable to reach the API server. Please check your internet connection and API server settings, then try again.',
  },
  {
    name: 'a non-API server returning 404',
    response: { outcome: 'not-found' },
    message:
      'The configured server is not a valid Job App Tracker API. Please check your API server settings and try again.',
  },
  {
    name: 'a non-API server returning HTML',
    response: { outcome: 'invalid-api-html' },
    message:
      'The configured server is not a valid Job App Tracker API. Please check your API server settings and try again.',
  },
] satisfies readonly FailureScenario[]

const account = TEST_ACCOUNTS.verified

test.describe('Login failures', () => {
  test('shows a friendly cancellation error when redirected with ?error=access_denied', async ({
    loginPage,
  }) => {
    // Act
    await loginPage.goto('/?error=access_denied')

    // Assert
    await loginPage.expectError(
      'Google sign-in was cancelled. Please try again.',
    )
    await expect(loginPage.googleButton).toBeEnabled()
  })

  for (const scenario of FAILURE_SCENARIOS) {
    test(`shows an actionable error for ${scenario.name}`, async ({
      authApi,
      loginPage,
      page,
    }) => {
      // Arrange
      authApi.respondWith(scenario.response)

      // Act
      await loginPage.goto()
      await loginPage.signInWithGoogle()

      // Assert
      await loginPage.expectError(scenario.message)
      await expect(page).toHaveURL('/')
      await expect(loginPage.googleButton).toBeEnabled()
      expect(authApi.signInRequests).toHaveLength(1)
    })
  }

  test('lets the user retry Google Sign-in after a failed attempt', async ({
    authApi,
    dashboardPage,
    loginPage,
  }) => {
    // Arrange
    authApi.respondWith({ outcome: 'server-error' })
    await loginPage.goto()
    await loginPage.signInWithGoogle()
    await loginPage.expectError(
      'An unexpected error occurred. Please try again.',
    )

    // Act
    authApi.respondWith({ outcome: 'success', user: account.user })
    await loginPage.signInWithGoogle()

    // Assert
    await dashboardPage.expectLoaded()
    expect(authApi.signInRequests).toHaveLength(2)
  })
})
