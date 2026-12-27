import { expect, type Locator, type Page } from '@playwright/test'

/**
 * Page object for the settings page (`/app/settings`).
 *
 * Models the account summary, the currency picker, the session sign-out and
 * the email-verified account-deletion flows. Selectors are role/label based
 * (the app ships no `data-testid` attributes).
 */
export class SettingsPage {
  readonly page: Page
  readonly heading: Locator
  readonly currencyButton: Locator
  readonly salaryPeriodButton: Locator
  readonly deleteAllDataButton: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', { name: 'Settings' })
    /* ListItemText renders primary + secondary into the button's accessible
     * name, so entries with a description are matched by prefix. */
    this.currencyButton = page.getByRole('button', { name: /^Currency/ })
    this.salaryPeriodButton = page.getByRole('button', {
      name: /^Default salary period/,
    })
    this.deleteAllDataButton = page.getByRole('button', {
      name: /^Delete All Data/,
    })
  }

  /** "Sign Out" inside the settings page (the shell has its own). */
  get signOutButton(): Locator {
    return this.page
      .locator('#main-content')
      .getByRole('button', { name: 'Sign Out', exact: true })
  }

  /** Navigates to the settings page and waits for it to render. */
  async goto(path = '/app/settings'): Promise<void> {
    await this.page.goto(path)
    await this.expectLoaded()
  }

  /** Asserts the settings page is fully rendered. */
  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/app\/settings$/)
    await expect(this.heading).toBeVisible()
    await expect(this.currencyButton).toBeVisible()
    await expect(this.salaryPeriodButton).toBeVisible()
    await expect(this.signOutButton).toBeVisible()
    await expect(this.deleteAllDataButton).toBeVisible()
  }

  /** Asserts the account section shows the given email. */
  async expectEmail(email: string): Promise<void> {
    await expect(this.page.getByText(email, { exact: true })).toBeVisible()
  }

  /** Asserts the currency row shows the given code. */
  async expectCurrency(code: string): Promise<void> {
    await expect(this.currencyButton).toContainText(code)
  }

  /** Asserts the default salary period row shows the given label. */
  async expectSalaryPeriod(label: string): Promise<void> {
    await expect(this.salaryPeriodButton).toContainText(label)
  }

  /** Asserts the read-only API Server URL row shows the given URL. */
  async expectApiServerUrl(url: string): Promise<void> {
    const main = this.page.locator('#main-content')
    await expect(
      main.getByText('API Server URL', { exact: true }),
    ).toBeVisible()
    await expect(main.getByText(url, { exact: true })).toBeVisible()
    await expect(
      main.getByRole('button', { name: /API Server URL/ }),
    ).toHaveCount(0)
  }

  /** Opens the currency picker and selects a currency. */
  async selectCurrency(code: string): Promise<void> {
    await this.currencyButton.click()
    const dialog = this.page.getByRole('dialog', { name: 'Select Currency' })
    await dialog.getByRole('button', { name: code, exact: true }).click()
  }

  /** Opens the default salary period picker and selects a period label. */
  async selectSalaryPeriod(label: string): Promise<void> {
    await this.salaryPeriodButton.click()
    const dialog = this.page.getByRole('dialog', {
      name: 'Select Default Salary Period',
    })
    await dialog.getByRole('button', { name: label, exact: true }).click()
  }

  /** Asserts the result snackbar shows the given message. */
  async expectSnackbar(message: string): Promise<void> {
    await expect(this.page.getByText(message, { exact: true })).toBeVisible()
  }

  /** Confirms sign-out from the session section. */
  async signOut(): Promise<void> {
    await this.signOutButton.click()
    const dialog = this.page.getByRole('dialog', { name: 'Sign Out?' })
    await dialog.getByRole('button', { name: 'Sign Out', exact: true }).click()
  }

  /** Opens the Delete All Data dialog and confirms sending the verification email. */
  async requestDeleteAllData(): Promise<void> {
    await this.deleteAllDataButton.click()
    const dialog = this.page.getByRole('dialog', { name: 'Delete All Data?' })
    await dialog
      .getByRole('button', { name: 'Send Confirmation Email', exact: true })
      .click()
  }
}
