import { expect, test } from '../../fixtures'
import { TEST_ACCOUNTS } from '../../fixtures/users'

/**
 * Settings page (`/app/settings`) coverage.
 *
 * Asserts the authenticated user can see their account summary (without a
 * Change Password section), update the default currency, sign out, and request
 * an email-verified account deletion confirmation link.
 */

const account = TEST_ACCOUNTS.verified

test.describe('Settings', () => {
  test.beforeEach(async ({ authApi }) => {
    authApi.authenticateAs(account.user)
  })

  test('loads the settings sections for an authenticated user without Change Password', async ({
    settingsApi,
    settingsPage,
  }) => {
    // Act
    await settingsPage.goto()

    // Assert — account, preferences, server, session, danger zone visible; no Change Password
    await settingsPage.expectEmail(account.user.email)
    await settingsPage.expectCurrency(settingsApi.settings.defaultCurrency)
    await settingsPage.expectApiServerUrl(
      `${new URL(settingsPage.page.url()).origin}/api`,
    )
    await expect(
      settingsPage.page.getByRole('button', { name: 'Change Password' }),
    ).toHaveCount(0)
  })

  test('displays the persisted custom API server URL as a read-only field', async ({
    settingsPage,
  }) => {
    const customOrigin = 'https://custom-api.example.com'
    await settingsPage.page.addInitScript((url) => {
      window.localStorage.setItem('job-app-tracker.api-server-url', url)
    }, customOrigin)

    await settingsPage.goto()

    await settingsPage.expectApiServerUrl(customOrigin)
  })

  test('updates the default currency', async ({
    settingsApi,
    settingsPage,
  }) => {
    // Act
    await settingsPage.goto()
    await settingsPage.selectCurrency('EUR')

    // Assert — the result snackbar and the refreshed currency row
    await settingsPage.expectSnackbar('Currency updated.')
    await settingsPage.expectCurrency('EUR')
    expect(settingsApi.updateRequests).toContainEqual({
      defaultCurrency: 'EUR',
    })
  })

  test('updates the default salary period', async ({
    settingsApi,
    settingsPage,
  }) => {
    // Act
    await settingsPage.goto()
    await settingsPage.expectSalaryPeriod('Monthly')
    await settingsPage.selectSalaryPeriod('Annual')

    // Assert — the result snackbar and the refreshed salary period row
    await settingsPage.expectSnackbar('Default salary period updated.')
    await settingsPage.expectSalaryPeriod('Annual')
    expect(settingsApi.updateRequests).toContainEqual({
      defaultSalaryPeriod: 'ANNUAL',
    })
  })

  test('signs out from the session section', async ({ settingsPage }) => {
    // Act
    await settingsPage.goto()
    await settingsPage.signOut()

    // Assert — the user is returned to the sign-in screen
    await expect(settingsPage.page).toHaveURL(/\/$/)
  })

  test('sends a confirmation email for Delete All Data and keeps the user on settings', async ({
    settingsApi,
    settingsPage,
  }) => {
    // Act
    await settingsPage.goto()
    await settingsPage.requestDeleteAllData()

    // Assert — dialog closes, snackbar shown, user remains on /app/settings
    await expect(
      settingsPage.page.getByRole('dialog', { name: 'Delete All Data?' }),
    ).toHaveCount(0)
    await settingsPage.expectSnackbar(
      'Check your email to confirm account deletion.',
    )
    await expect(settingsPage.page).toHaveURL(/\/app\/settings$/)
    expect(settingsApi.deleteAccountCalls).toBe(1)
  })

  test('shows a throttle message and keeps the dialog open on 429', async ({
    settingsApi,
    settingsPage,
  }) => {
    // Arrange
    settingsApi.failDeleteAccount({ status: 429, message: 'Too Many Requests' })

    // Act
    await settingsPage.goto()
    await settingsPage.requestDeleteAllData()

    // Assert
    const dialog = settingsPage.page.getByRole('dialog', {
      name: 'Delete All Data?',
    })
    await expect(
      dialog.getByText('Too many attempts. Please wait before trying again.', {
        exact: true,
      }),
    ).toBeVisible()
  })
})
