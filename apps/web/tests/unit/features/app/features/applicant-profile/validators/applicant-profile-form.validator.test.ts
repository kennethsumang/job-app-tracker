import type { ApplicantProfileFormInput } from '@/features/app/features/applicant-profile/types'
import {
  APPLICANT_PROFILE_LIMITS,
  ApplicantProfileFormValidator,
  isSafeHttpUrl,
  toUpdateApplicantProfilePayload,
} from '@/features/app/features/applicant-profile/validators/applicant-profile-form.validator'

function makeForm(
  overrides: Partial<ApplicantProfileFormInput> = {},
): ApplicantProfileFormInput {
  return {
    fullName: '',
    headline: '',
    summary: '',
    email: '',
    phone: '',
    location: '',
    links: [],
    customFields: [],
    ...overrides,
  }
}

describe('isSafeHttpUrl', () => {
  it.each(['https://github.com/janedoe', 'http://localhost:3000/portfolio'])(
    'accepts safe http/https URL %s',
    (url) => {
      expect(isSafeHttpUrl(url)).toBe(true)
    },
  )

  it.each([
    '',
    '   ',
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'file:///etc/passwd',
    'github.com/janedoe',
  ])('rejects unsafe or invalid URL %j', (url) => {
    expect(isSafeHttpUrl(url)).toBe(false)
  })
})

describe('ApplicantProfileFormValidator', () => {
  const validator = new ApplicantProfileFormValidator()

  it('accepts an all-empty form (all fields optional)', () => {
    const result = validator.validate(makeForm())
    expect(result.success).toBe(true)
  })

  it('accepts a fully populated valid form', () => {
    const result = validator.validate(
      makeForm({
        fullName: '  Jane Doe  ',
        headline: 'Senior Full-Stack Engineer',
        summary: 'Experienced engineer.',
        email: 'jane.doe@example.com',
        phone: '+63 (917) 123-4567',
        location: 'Manila, Philippines',
        links: [
          {
            _key: 'l1',
            label: 'GitHub',
            url: 'https://github.com/janedoe',
            type: 'github',
          },
          {
            _key: 'l2',
            label: 'Portfolio',
            url: 'http://janedoe.dev',
            type: '',
          },
        ],
        customFields: [
          { _key: 'c1', label: 'Work Authorization', value: 'PH Citizen' },
        ],
      }),
    )

    expect(result.success).toBe(true)
  })

  it('rejects invalid email and phone formats', () => {
    const result = validator.validate(
      makeForm({
        email: 'invalid-email',
        phone: 'abc-123',
      }),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors.email).toBeDefined()
      expect(result.errors.phone).toBeDefined()
    }
  })

  it('rejects unsafe link URLs and missing link labels', () => {
    const result = validator.validate(
      makeForm({
        links: [
          { _key: 'l1', label: '   ', url: 'javascript:alert(1)', type: '' },
        ],
      }),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['links.0.label']).toBeDefined()
      expect(result.errors['links.0.url']).toBeDefined()
    }
  })

  it('rejects empty custom field labels and values', () => {
    const result = validator.validate(
      makeForm({
        customFields: [{ _key: 'c1', label: '  ', value: '' }],
      }),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['customFields.0.label']).toBeDefined()
      expect(result.errors['customFields.0.value']).toBeDefined()
    }
  })

  it('rejects scalar fields exceeding maximum lengths', () => {
    const result = validator.validate(
      makeForm({
        fullName: 'a'.repeat(APPLICANT_PROFILE_LIMITS.fullNameMax + 1),
        headline: 'a'.repeat(APPLICANT_PROFILE_LIMITS.headlineMax + 1),
        summary: 'a'.repeat(APPLICANT_PROFILE_LIMITS.summaryMax + 1),
        location: 'a'.repeat(APPLICANT_PROFILE_LIMITS.locationMax + 1),
      }),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors.fullName).toBeDefined()
      expect(result.errors.headline).toBeDefined()
      expect(result.errors.summary).toBeDefined()
      expect(result.errors.location).toBeDefined()
    }
  })

  it('rejects links and customFields exceeding maximum array sizes', () => {
    const result = validator.validate(
      makeForm({
        links: Array.from(
          { length: APPLICANT_PROFILE_LIMITS.maxLinks + 1 },
          (_, i) => ({
            _key: `l-${i}`,
            label: `Link ${i}`,
            url: `https://example.com/${i}`,
            type: '',
          }),
        ),
        customFields: Array.from(
          { length: APPLICANT_PROFILE_LIMITS.maxCustomFields + 1 },
          (_, i) => ({
            _key: `c-${i}`,
            label: `Field ${i}`,
            value: `Value ${i}`,
          }),
        ),
      }),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors.links).toBeDefined()
      expect(result.errors.customFields).toBeDefined()
    }
  })
})

describe('toUpdateApplicantProfilePayload', () => {
  it('trims values, maps empty scalars to null, and strips internal row keys', () => {
    const payload = toUpdateApplicantProfilePayload(
      makeForm({
        fullName: '  Jane Doe  ',
        headline: '   ',
        summary: '',
        email: '  jane@example.com  ',
        phone: '',
        location: '  Manila  ',
        links: [
          {
            _key: 'l1',
            label: '  GitHub  ',
            url: '  https://github.com/janedoe  ',
            type: '  github  ',
          },
          {
            _key: 'l2',
            label: 'Portfolio',
            url: 'https://janedoe.dev',
            type: '   ',
          },
        ],
        customFields: [
          { _key: 'c1', label: '  Notice  ', value: '  30 days  ' },
        ],
      }),
    )

    expect(payload).toEqual({
      fullName: 'Jane Doe',
      headline: null,
      summary: null,
      email: 'jane@example.com',
      phone: null,
      location: 'Manila',
      links: [
        { label: 'GitHub', url: 'https://github.com/janedoe', type: 'github' },
        { label: 'Portfolio', url: 'https://janedoe.dev' },
      ],
      customFields: [{ label: 'Notice', value: '30 days' }],
    })
  })
})
