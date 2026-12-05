import { expect, test } from '../../../fixtures'
import { TEST_ACCOUNTS } from '../../../fixtures/users'

/**
 * Happy-path coverage for the Google Sign-in screen (`/`).
 *
 * Each test follows Arrange → Act → Assert.
 */

const account = TEST_ACCOUNTS.verified

test.describe('Login', () => {
  test('renders the Google Sign-in button with no email/password inputs or sign-up link', async ({
    authApi,
    loginPage,
    page,
  }) => {
    // Act
    await loginPage.goto()

    // Assert
    await expect(loginPage.subtitle).toBeVisible()
    await expect(loginPage.googleButton).toHaveText('Continue with Google')
    await expect(page.getByLabel(/email/i)).toHaveCount(0)
    await expect(page.getByLabel(/password/i)).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Sign up' })).toHaveCount(0)
    await loginPage.expectNoError()
    expect(authApi.signInRequests).toHaveLength(0)
  })

  test('signs in with Google and lands on the dashboard with data loaded', async ({
    appApi,
    authApi,
    dashboardPage,
    loginPage,
  }) => {
    // Arrange
    authApi.respondWith({ outcome: 'success', user: account.user })

    // Act
    await loginPage.goto()
    await loginPage.signInWithGoogle()

    // Assert
    await dashboardPage.expectLoaded()
    await dashboardPage.expectSummary(appApi.dashboardCounts)
    expect(authApi.signInRequests).toHaveLength(1)
    expect(authApi.lastSignInRequest?.payload.provider).toBe('google')
    expect(authApi.lastSignInRequest?.payload.callbackURL).toMatch(/\/app$/)
  })

  test('disables the Google button and shows progress while the request is in flight', async ({
    authApi,
    dashboardPage,
    loginPage,
  }) => {
    // Arrange
    authApi.respondWith(
      { outcome: 'success', user: account.user },
      { latencyMs: 750 },
    )

    // Act
    await loginPage.goto()
    await loginPage.signInWithGoogle()

    // Assert
    await loginPage.expectSubmitting()
    await dashboardPage.expectLoaded()
    expect(authApi.signInRequests).toHaveLength(1)
  })

  test('displays the account-deleted confirmation notice when ?accountDeleted=true', async ({
    loginPage,
  }) => {
    // Act
    await loginPage.goto('/?accountDeleted=true')

    // Assert
    await loginPage.expectAccountDeletedNotice()
    await loginPage.expectNoError()
  })
})
