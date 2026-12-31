import { expect, test } from '../../fixtures'
import { TEST_ACCOUNTS } from '../../fixtures/users'

const account = TEST_ACCOUNTS.verified

test.describe('Applicant Profile Tabs & Work Experiences', () => {
  test.beforeEach(async ({ authApi }) => {
    authApi.authenticateAs(account.user)
  })

  test('defaults to Profile tab, syncs ?tab=work-experiences, and falls back on invalid tab', async ({
    applicantProfilePage,
  }) => {
    await applicantProfilePage.goto('/app/profile')

    await expect(applicantProfilePage.profileTab).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(
      applicantProfilePage.page.getByRole('heading', {
        name: 'Personal & Contact Information',
      }),
    ).toBeVisible()

    // Switch to Work Experience tab
    await applicantProfilePage.selectWorkExperiencesTab()
    await expect(applicantProfilePage.page).toHaveURL(
      /\/app\/profile\?tab=work-experiences$/,
    )
    await expect(applicantProfilePage.workExperiencesTab).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(
      applicantProfilePage.cardByRoleTitle(
        'Senior Software Engineer · Acme Corp',
      ),
    ).toBeVisible()

    // Reload preserves the active tab
    await applicantProfilePage.page.reload()
    await expect(applicantProfilePage.workExperiencesTab).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(
      applicantProfilePage.cardByRoleTitle(
        'Senior Software Engineer · Acme Corp',
      ),
    ).toBeVisible()

    // Unknown tab query safely falls back to Profile
    await applicantProfilePage.goto('/app/profile?tab=unknown-tab')
    await expect(applicantProfilePage.profileTab).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  test('prompts before switching tabs when there are unsaved changes', async ({
    applicantProfilePage,
  }) => {
    await applicantProfilePage.goto('/app/profile')

    // Make Profile tab dirty
    const fullNameInput = applicantProfilePage.page.getByLabel('Full name')
    await fullNameInput.fill('Jane Unsaved')

    // Try switching to Work Experience
    await applicantProfilePage.selectWorkExperiencesTab()
    await expect(applicantProfilePage.unsavedChangesDialog).toBeVisible()

    // Choose "Stay on this tab" -> remains on Profile with edits intact
    await applicantProfilePage.unsavedChangesDialog
      .getByRole('button', { name: 'Stay on this tab' })
      .click()
    await expect(applicantProfilePage.unsavedChangesDialog).toHaveCount(0)
    await expect(applicantProfilePage.profileTab).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(fullNameInput).toHaveValue('Jane Unsaved')

    // Try switching again and confirm discard
    await applicantProfilePage.selectWorkExperiencesTab()
    await applicantProfilePage.unsavedChangesDialog
      .getByRole('button', { name: 'Discard changes' })
      .click()
    await expect(applicantProfilePage.workExperiencesTab).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  test('creates a work experience from empty state with highlights and metadata and saves via PUT', async ({
    applicantProfileApi,
    applicantProfilePage,
  }) => {
    applicantProfileApi.setWorkExperiences([])

    await applicantProfilePage.goto('/app/profile?tab=work-experiences')
    await expect(
      applicantProfilePage.page.getByText(
        'No work experience added yet. Add your roles, achievements, and career timeline.',
      ),
    ).toBeVisible()

    await applicantProfilePage.page
      .getByRole('button', { name: 'Add your first role' })
      .click()

    await applicantProfilePage.page
      .getByLabel(/Job title/)
      .fill('Principal Engineer')
    await applicantProfilePage.page.getByLabel(/Company/).fill('Initech')
    await applicantProfilePage.page.getByLabel('Location').fill('Singapore')
    await applicantProfilePage.page.getByLabel(/Start date/).fill('2025-01-15')

    // Toggle "I currently work here" -> disables end date
    const endDateInput = applicantProfilePage.page.getByLabel('End date')
    await applicantProfilePage.page.getByLabel('I currently work here').check()
    await expect(endDateInput).toBeDisabled()

    await applicantProfilePage.page
      .getByLabel('Role summary')
      .fill('Architected multi-region platform.')

    // Add a highlight
    await applicantProfilePage.page
      .getByRole('button', { name: 'Add highlight' })
      .click()
    await applicantProfilePage.page
      .getByLabel(/Highlight 1/)
      .fill('Cut cloud spend by 30%')

    // Add a metadata detail
    await applicantProfilePage.page
      .getByRole('button', { name: 'Add detail' })
      .click()
    await applicantProfilePage.page.getByLabel(/Detail label/).fill('teamSize')
    await applicantProfilePage.page.getByLabel(/Value/).fill('12')

    await applicantProfilePage.saveButton.click()

    await applicantProfilePage.expectSnackbar('Work experiences saved.')
    expect(applicantProfileApi.syncWorkExperiencesRequests).toHaveLength(1)
    expect(applicantProfileApi.syncWorkExperiencesRequests[0]).toEqual({
      items: [
        {
          companyName: 'Initech',
          jobTitle: 'Principal Engineer',
          employmentType: null,
          workplaceType: null,
          location: 'Singapore',
          startDate: '2025-01-15',
          endDate: null,
          isCurrent: true,
          summary: 'Architected multi-region platform.',
          highlights: ['Cut cloud spend by 30%'],
          sortOrder: 0,
          metadata: { teamSize: '12' },
        },
      ],
    })
  })

  test('reorders, edits, removes, and discards work experiences while preserving existing IDs', async ({
    applicantProfileApi,
    applicantProfilePage,
  }) => {
    await applicantProfilePage.goto('/app/profile?tab=work-experiences')

    // Move second item ("Software Engineer · Globex") up to index 0
    await applicantProfilePage.page
      .getByRole('button', { name: 'Move Software Engineer · Globex up' })
      .click()

    // Expand and update its job title
    await applicantProfilePage.page
      .getByRole('button', {
        name: 'Expand Software Engineer · Globex details',
      })
      .click()
    await applicantProfilePage.page
      .locator('#work-exp-job-title-0')
      .fill('Lead Software Engineer')

    // Discard restores original order and title
    await applicantProfilePage.discardButton.click()
    await expect(applicantProfilePage.saveButton).toBeDisabled()
    await expect(
      applicantProfilePage.cardByRoleTitle('Software Engineer · Globex'),
    ).toBeVisible()

    // Reorder again and save
    await applicantProfilePage.page
      .getByRole('button', { name: 'Move Software Engineer · Globex up' })
      .click()
    await applicantProfilePage.saveButton.click()

    await applicantProfilePage.expectSnackbar('Work experiences saved.')
    const lastPayload = applicantProfileApi.syncWorkExperiencesRequests.at(-1)
    expect(lastPayload?.items.map((item) => item.id)).toEqual([
      'we_e2e_2',
      'we_e2e_1',
    ])
    expect(lastPayload?.items.map((item) => item.sortOrder)).toEqual([0, 1])

    // Remove the first item and save
    await applicantProfilePage.page
      .getByRole('button', { name: 'Remove Software Engineer · Globex' })
      .click()
    await applicantProfilePage.saveButton.click()
    await applicantProfilePage.expectSnackbar('Work experiences saved.')
    expect(
      applicantProfileApi.syncWorkExperiencesRequests
        .at(-1)
        ?.items.map((item) => item.id),
    ).toEqual(['we_e2e_1'])
  })

  test('validates invalid dates, auto-expands collapsed invalid cards, and recovers from API errors', async ({
    applicantProfileApi,
    applicantProfilePage,
  }) => {
    // 1. Load error + Retry recovery
    applicantProfileApi.failLoadWorkExperiences('network-error')
    await applicantProfilePage.goto('/app/profile?tab=work-experiences')

    await expect(applicantProfilePage.page.getByRole('alert')).toContainText(
      'Unable to reach the server.',
    )

    applicantProfileApi.clearFailures()
    await applicantProfilePage.page
      .getByRole('button', { name: 'Retry' })
      .click()
    await expect(
      applicantProfilePage.cardByRoleTitle(
        'Senior Software Engineer · Acme Corp',
      ),
    ).toBeVisible()

    // 2. Client-side validation auto-expands collapsed invalid card
    await applicantProfilePage.page
      .getByRole('button', {
        name: 'Expand Software Engineer · Globex details',
      })
      .click()
    await applicantProfilePage.page
      .locator('#work-exp-end-date-1')
      .fill('2020-01-01')
    // Collapse it again before submitting
    await applicantProfilePage.page
      .getByRole('button', {
        name: 'Collapse Software Engineer · Globex details',
      })
      .click()

    await applicantProfilePage.saveButton.click()

    await expect(
      applicantProfilePage.page.getByText(
        'Please fix the highlighted validation errors before saving.',
      ),
    ).toBeVisible()
    await expect(
      applicantProfilePage.page.getByText(
        'End date must be on or after start date.',
      ),
    ).toBeVisible()

    // Fix date, then simulate save network error -> edits stay intact
    await applicantProfilePage.page
      .locator('#work-exp-end-date-1')
      .fill('2023-12-31')
    await applicantProfilePage.page
      .locator('#work-exp-location-1')
      .fill('Davao, Philippines')

    applicantProfileApi.failSyncWorkExperiences('network-error')
    await applicantProfilePage.saveButton.click()

    await expect(
      applicantProfilePage.page.getByText(
        'Network error while saving. Your changes are still on this page—please try again.',
      ),
    ).toBeVisible()
    await expect(
      applicantProfilePage.page.locator('#work-exp-location-1'),
    ).toHaveValue('Davao, Philippines')
  })
})
