import { expect, type Locator, type Page } from '@playwright/test'

/**
 * Page object for the Google Sign-in screen (`/`).
 *
 * Selectors are role/label based (the app ships no `data-testid` attributes),
 * which keeps them aligned with what assistive technology and users see. UI
 * copy is asserted here once, so a copy change only touches this file.
 */
export class LoginPage {
  readonly page: Page
  readonly heading: Locator
  readonly subtitle: Locator
  readonly googleButton: Locator
  readonly errorBanner: Locator
  readonly accountDeletedBanner: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', {
      level: 1,
      name: 'Job App Tracker',
    })
    this.subtitle = page.getByText('Sign in to manage your job applications', {
      exact: true,
    })
    this.googleButton = page.getByRole('button', {
      name: /Continue with Google|Redirecting to Google…/,
    })
    this.errorBanner = page.getByRole('alert')
    this.accountDeletedBanner = page.getByRole('status')
  }

  /** Navigates to the login route and waits for the screen to be interactive. */
  async goto(path = '/'): Promise<void> {
    await this.page.goto(path)
    await this.expectLoaded()
  }

  /** Asserts the login screen finished bootstrapping (auth session resolved). */
  async expectLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible()
    await expect(this.subtitle).toBeVisible()
    await expect(this.googleButton).toBeVisible()
    await expect(this.googleButton).toBeEnabled()
  }

  /** Clicks the "Continue with Google" button. */
  async signInWithGoogle(): Promise<void> {
    await this.googleButton.click()
  }

  /** Asserts the request-level or OAuth error banner shows `message`. */
  async expectError(message: string): Promise<void> {
    await expect(this.errorBanner).toBeVisible()
    await expect(this.errorBanner).toHaveText(message)
  }

  /** Asserts no error banner is rendered. */
  async expectNoError(): Promise<void> {
    await expect(this.errorBanner).toHaveCount(0)
  }

  /** Asserts the account-deleted confirmation banner is rendered. */
  async expectAccountDeletedNotice(): Promise<void> {
    await expect(this.accountDeletedBanner).toBeVisible()
    await expect(this.accountDeletedBanner).toHaveText(
      'Your account and all associated data have been permanently deleted.',
    )
  }

  /** Asserts the pending state: button disabled, busy and showing a spinner. */
  async expectSubmitting(): Promise<void> {
    await expect(this.googleButton).toBeDisabled()
    await expect(this.googleButton).toHaveAttribute('aria-busy', 'true')
    await expect(
      this.page.getByRole('progressbar', { name: 'Redirecting to Google…' }),
    ).toBeVisible()
  }
}
