import { expect, test } from '../../../fixtures'
import { TEST_ACCOUNTS } from '../../../fixtures/users'
import { corsHeaders, fulfillJson } from '../../../mocks/http'

const CUSTOM_API_ORIGIN = 'https://custom-api.example.com'
const account = TEST_ACCOUNTS.verified

test.describe('API server settings on login page', () => {
  test('opens dialog via settings button, validates insecure URLs, and closes via Escape restoring focus', async ({
    loginPage,
    page,
  }) => {
    await loginPage.goto()
    await loginPage.openApiServerDialog()

    await expect(loginPage.apiServerInput).toBeFocused()
    await expect(loginPage.apiServerResetButton).toBeDisabled()

    // Insecure remote HTTP is blocked
    await loginPage.apiServerInput.fill('http://remote.example.com')
    await loginPage.apiServerSaveButton.click()
    await expect(
      loginPage.apiServerDialog.getByText(/Remote API servers must use HTTPS/),
    ).toBeVisible()
    await expect(loginPage.apiServerDialog).toBeVisible()

    // Escape dismisses modal and restores focus to trigger button
    await page.keyboard.press('Escape')
    await expect(loginPage.apiServerDialog).toBeHidden()
    await expect(loginPage.apiServerButton).toBeFocused()
  })

  test('tests connection on demand without blocking Save and handles invalid responses', async ({
    loginPage,
    page,
  }) => {
    const probedUrls: string[] = []
    await page.route(`${CUSTOM_API_ORIGIN}/api`, async (route) => {
      probedUrls.push(route.request().url())
      await fulfillJson(route, 200, {
        data: 'Hello World!',
        meta: { timestamp: '2026-01-01T00:00:00.000Z' },
      })
    })
    await page.route('https://spa.example.com/api', async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders(route),
        contentType: 'text/html',
        body: '<!doctype html><html><body>Not an API</body></html>',
      })
    })

    await loginPage.goto()
    await loginPage.openApiServerDialog()

    // Typing alone must never trigger passive network probes
    await loginPage.apiServerInput.fill(`${CUSTOM_API_ORIGIN}/api/`)
    expect(probedUrls).toHaveLength(0)

    // Explicit Test connection succeeds
    await loginPage.apiServerTestButton.click()
    await expect(loginPage.apiServerDialog.getByRole('status')).toHaveText(
      `Connected to ${CUSTOM_API_ORIGIN}.`,
    )
    expect(probedUrls).toEqual([`${CUSTOM_API_ORIGIN}/api`])

    // Non-API HTML response is rejected clearly
    await loginPage.apiServerInput.fill('https://spa.example.com')
    await loginPage.apiServerTestButton.click()
    await expect(loginPage.apiServerDialog.getByRole('status')).toHaveText(
      'Server responded, but it does not appear to be a valid Job App Tracker API.',
    )
  })

  test('persists custom API server across reloads, routes all auth and API requests to it, and resets to default', async ({
    appApi,
    authApi,
    dashboardPage,
    loginPage,
    page,
    settingsPage,
  }) => {
    const requestedUrls: string[] = []
    page.on('request', (request) => {
      const url = request.url()
      if (url.includes('/api/')) {
        requestedUrls.push(url)
      }
    })

    authApi.respondWith({ outcome: 'success', user: account.user })

    await loginPage.goto()
    await loginPage.openApiServerDialog()
    await loginPage.apiServerInput.fill(`${CUSTOM_API_ORIGIN}/api/`)
    await loginPage.apiServerSaveButton.click()

    await expect(loginPage.apiServerDialog).toBeHidden()
    await expect(loginPage.activeServerChip(CUSTOM_API_ORIGIN)).toBeVisible()

    // Persists across full reload
    await page.reload()
    await loginPage.expectLoaded()
    await expect(loginPage.activeServerChip(CUSTOM_API_ORIGIN)).toBeVisible()

    // Sign in and verify auth + REST requests use the custom API origin
    requestedUrls.length = 0
    await loginPage.signInWithGoogle()
    await dashboardPage.expectLoaded()
    await dashboardPage.expectSummary(appApi.dashboardCounts)

    expect(
      requestedUrls.some((url) =>
        url.startsWith(`${CUSTOM_API_ORIGIN}/api/auth/sign-in/social`),
      ),
    ).toBe(true)
    expect(
      requestedUrls.some((url) =>
        url.startsWith(`${CUSTOM_API_ORIGIN}/api/applications`),
      ),
    ).toBe(true)

    // Return to login via sign-out and reset to default
    await settingsPage.goto()
    await settingsPage.signOut()
    await loginPage.expectLoaded()

    await loginPage.activeServerChip(CUSTOM_API_ORIGIN).click()
    await expect(loginPage.apiServerDialog).toBeVisible()
    await loginPage.apiServerResetButton.click()
    await expect(loginPage.apiServerDialog).toBeHidden()
    await expect(loginPage.activeServerChip(CUSTOM_API_ORIGIN)).toHaveCount(0)

    await page.reload()
    await loginPage.expectLoaded()
    await expect(loginPage.activeServerChip(CUSTOM_API_ORIGIN)).toHaveCount(0)
  })
})
