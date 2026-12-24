import { expect, test } from '../../../fixtures'
import { TEST_ACCOUNTS } from '../../../fixtures/users'
import { buildApplication } from '../../../mocks/app-data-api.mock'
import {
  corsHeaders,
  fulfillCorsPreflight,
  fulfillEnvelope,
  fulfillJson,
} from '../../../mocks/http'

const CUSTOM_API_ORIGIN = 'https://custom-api.example.com'
const SERVER_A_ORIGIN = 'https://server-a.example.com'
const SERVER_B_ORIGIN = 'https://server-b.example.com'
const API_SERVER_STORAGE_KEY = 'job-app-tracker.api-server-url'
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

  test('switching from server A to server B signs the user out and clears all cached server A data', async ({
    appApi,
    applicationsListPage,
    authApi,
    dashboardPage,
    loginPage,
    page,
  }) => {
    const serverAApplication = buildApplication({
      id: 'app_server_a_1',
      companyName: 'Server A Secret Corp',
      positionTitle: 'Principal Engineer',
      status: 'APPLIED',
    })
    const serverBApplication = buildApplication({
      id: 'app_server_b_1',
      companyName: 'Server B Public Inc',
      positionTitle: 'Staff Engineer',
      status: 'INTERVIEW',
    })

    appApi.setApplications([serverAApplication])
    appApi.setUpcomingInterviews([])
    authApi.respondWith({ outcome: 'success', user: account.user })

    const serverASignOutUrls: string[] = []
    let serverBAuthenticated = false

    // Intercept Server A sign-out so we can verify best-effort revocation.
    await page.route(`${SERVER_A_ORIGIN}/api/auth/sign-out`, async (route) => {
      if (route.request().method() === 'OPTIONS') {
        await fulfillCorsPreflight(route)
        return
      }
      serverASignOutUrls.push(route.request().url())
      authApi.clearSession()
      await fulfillJson(route, 200, { success: true })
    })

    // Server B has its own auth & data state independent from Server A.
    await page.route(`${SERVER_B_ORIGIN}/api/auth/**`, async (route) => {
      if (route.request().method() === 'OPTIONS') {
        await fulfillCorsPreflight(route)
        return
      }
      const url = new URL(route.request().url())
      if (url.pathname.endsWith('/get-session')) {
        if (!serverBAuthenticated) {
          await fulfillJson(route, 200, null)
          return
        }
        await fulfillJson(route, 200, {
          session: {
            id: 'sess_server_b',
            token: 'token_server_b',
            userId: account.user.id,
            expiresAt: new Date(Date.now() + 3600_000).toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          user: account.user,
        })
        return
      }
      if (url.pathname.endsWith('/sign-in/social')) {
        serverBAuthenticated = true
        await fulfillJson(route, 200, {
          redirect: true,
          url: `${new URL(page.url()).origin}/app`,
        })
        return
      }
      await fulfillJson(route, 200, { success: true })
    })

    await page.route(`${SERVER_B_ORIGIN}/api/applications**`, async (route) => {
      if (route.request().method() === 'OPTIONS') {
        await fulfillCorsPreflight(route)
        return
      }
      await fulfillEnvelope(route, {
        data: [serverBApplication],
        count: 1,
      })
    })

    await page.route(`${SERVER_B_ORIGIN}/api/interviews**`, async (route) => {
      if (route.request().method() === 'OPTIONS') {
        await fulfillCorsPreflight(route)
        return
      }
      await fulfillEnvelope(route, [])
    })

    // 1. Configure Server A and log in on Server A.
    await loginPage.goto()
    await loginPage.openApiServerDialog()
    await loginPage.apiServerInput.fill(SERVER_A_ORIGIN)
    await loginPage.apiServerSaveButton.click()
    await expect(loginPage.activeServerChip(SERVER_A_ORIGIN)).toBeVisible()

    await loginPage.signInWithGoogle()
    await dashboardPage.expectLoaded()

    // Populate applications cache and filter store with Server A data.
    await applicationsListPage.goto()
    await expect(page.getByText('Server A Secret Corp')).toBeVisible()

    // 2. Switch API server from A to B while authenticated (as happens via a
    //    cross-tab server switch in the same browser).
    await page.evaluate(
      ({ key, oldValue, newValue }) => {
        window.localStorage.setItem(key, newValue)
        window.dispatchEvent(
          new StorageEvent('storage', { key, oldValue, newValue }),
        )
      },
      {
        key: API_SERVER_STORAGE_KEY,
        oldValue: SERVER_A_ORIGIN,
        newValue: SERVER_B_ORIGIN,
      },
    )

    // 3. User is immediately signed out, redirected to login, and no Server A
    //    data is rendered.
    await loginPage.expectLoaded()
    await expect(loginPage.activeServerChip(SERVER_B_ORIGIN)).toBeVisible()
    await expect(page.getByText('Server A Secret Corp')).toHaveCount(0)
    await expect.poll(() => serverASignOutUrls.length).toBe(1)

    // Protected route remains blocked while signed out on Server B.
    await page.goto('/app/applications')
    await loginPage.expectLoaded()
    await expect(page.getByText('Server A Secret Corp')).toHaveCount(0)

    // 4. Signing in on Server B renders only Server B data (zero stale Server A
    //    cache).
    await loginPage.signInWithGoogle()
    await dashboardPage.expectLoaded()
    await applicationsListPage.goto()
    await expect(page.getByText('Server B Public Inc')).toBeVisible()
    await expect(page.getByText('Server A Secret Corp')).toHaveCount(0)
  })
})
