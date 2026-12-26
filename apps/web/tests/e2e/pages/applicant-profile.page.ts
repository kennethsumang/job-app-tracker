import { expect, type Locator, type Page } from '@playwright/test'

/**
 * Page object for the tabbed Applicant Profile page (`/app/profile`).
 *
 * Uses accessibility-first role and label locators (no `data-testid`).
 */
export class ApplicantProfilePageObject {
  readonly page: Page
  readonly heading: Locator
  readonly profileTab: Locator
  readonly workExperiencesTab: Locator
  readonly saveButton: Locator
  readonly discardButton: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', {
      level: 1,
      name: 'Applicant Profile',
    })
    this.profileTab = page.getByRole('tab', { name: 'Profile', exact: true })
    this.workExperiencesTab = page.getByRole('tab', {
      name: 'Work Experience',
      exact: true,
    })
    this.saveButton = page.getByRole('button', {
      name: 'Save changes',
      exact: true,
    })
    this.discardButton = page.getByRole('button', {
      name: 'Discard changes',
      exact: true,
    })
  }

  get addExperienceButton(): Locator {
    return this.page.getByRole('button', {
      name: 'Add experience',
      exact: true,
    })
  }

  get unsavedChangesDialog(): Locator {
    return this.page.getByRole('dialog', { name: 'Discard unsaved changes?' })
  }

  async goto(path = '/app/profile'): Promise<void> {
    await this.page.goto(path)
    await expect(this.heading).toBeVisible()
  }

  async selectProfileTab(): Promise<void> {
    await this.profileTab.click()
  }

  async selectWorkExperiencesTab(): Promise<void> {
    await this.workExperiencesTab.click()
  }

  async expectSnackbar(message: string): Promise<void> {
    await expect(this.page.getByText(message, { exact: true })).toBeVisible()
  }

  cardByRoleTitle(roleLabel: string): Locator {
    return this.page.getByRole('article', { name: roleLabel })
  }
}
