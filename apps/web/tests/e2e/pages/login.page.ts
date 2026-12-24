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
  readonly apiServerButton: Locator
  readonly apiServerDialog: Locator
  readonly apiServerInput: Locator
  readonly apiServerTestButton: Locator
  readonly apiServerResetButton: Locator
  readonly apiServerSaveButton: Locator
  readonly apiServerCancelButton: Locator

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
    this.apiServerButton = page.getByRole('button', {
      name: 'API server settings',
    })
    this.apiServerDialog = page.getByRole('dialog', { name: 'API Server' })
    this.apiServerInput = this.apiServerDialog.getByLabel('API server URL')
    this.apiServerTestButton = this.apiServerDialog.getByRole('button', {
      name: /Test connection|Testing…/,
    })
    this.apiServerResetButton = this.apiServerDialog.getByRole('button', {
      name: 'Reset to default',
    })
    this.apiServerSaveButton = this.apiServerDialog.getByRole('button', {
      name: 'Save',
    })
    this.apiServerCancelButton = this.apiServerDialog.getByRole('button', {
      name: 'Cancel',
    })
  }

  /** Opens the API Server settings modal from the login screen. */
  async openApiServerDialog(): Promise<void> {
    await this.apiServerButton.click()
    await expect(this.apiServerDialog).toBeVisible()
  }

  /** Returns the active custom API server indicator chip for `url`. */
  activeServerChip(url: string): Locator {
    return this.page.getByRole('button', {
      name: `Active custom API server: ${url}. Activate to change.`,
    })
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
