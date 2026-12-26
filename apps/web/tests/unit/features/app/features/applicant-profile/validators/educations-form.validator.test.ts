import type {
  ApplicantEducation,
  EducationsFormInput,
  FormEducationRow,
} from '@/features/app/features/applicant-profile/types'
import {
  EDUCATION_LIMITS,
  EducationsFormValidator,
  educationsToFormInput,
  toSyncEducationsPayload,
} from '@/features/app/features/applicant-profile/validators/educations-form.validator'

function makeRow(overrides: Partial<FormEducationRow> = {}): FormEducationRow {
  return {
    _key: 'edu-key-1',
    institution: 'University of the Philippines',
    program: 'B.S. in Computer Science',
    location: 'Quezon City, Philippines',
    startDate: '2018-08-01',
    endDate: '2022-06-01',
    isCurrent: false,
    achievements: 'Magna Cum Laude',
    highlights: [],
    metadata: [],
    ...overrides,
  }
}

describe('EducationsFormValidator', () => {
  const validator = new EducationsFormValidator()

  it('accepts an empty items array', () => {
    const result = validator.validate({ items: [] })
    expect(result.success).toBe(true)
  })

  it('accepts valid education entries including entries with omitted dates', () => {
    const input: EducationsFormInput = {
      items: [
        makeRow(),
        makeRow({
          _key: 'edu-key-2',
          institution: 'Online Bootcamp',
          program: 'Full-Stack Web Development',
          startDate: '',
          endDate: '',
          achievements: '',
        }),
      ],
    }

    const result = validator.validate(input)
    expect(result.success).toBe(true)
  })

  it('rejects missing institution and invalid calendar dates', () => {
    const result = validator.validate({
      items: [
        makeRow({
          institution: '   ',
          startDate: '2026-02-30',
          endDate: '2026-13-01',
        }),
      ],
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['items.0.institution']).toBeDefined()
      expect(result.errors['items.0.startDate']).toBeDefined()
      expect(result.errors['items.0.endDate']).toBeDefined()
    }
  })

  it('rejects endDate before startDate and isCurrent=true with non-empty endDate', () => {
    const rangeResult = validator.validate({
      items: [makeRow({ startDate: '2024-01-01', endDate: '2023-01-01' })],
    })
    expect(rangeResult.success).toBe(false)
    if (!rangeResult.success) {
      expect(rangeResult.errors['items.0.endDate']).toBeDefined()
    }

    const currentResult = validator.validate({
      items: [makeRow({ isCurrent: true, endDate: '2026-06-01' })],
    })
    expect(currentResult.success).toBe(false)
    if (!currentResult.success) {
      expect(currentResult.errors['items.0.endDate']).toBeDefined()
    }
  })

  it('rejects prototype-polluting and duplicate metadata keys', () => {
    const result = validator.validate({
      items: [
        makeRow({
          metadata: [
            { _key: 'm1', key: '__proto__', value: 'bad' },
            { _key: 'm2', key: 'advisor', value: 'Dr. A' },
            { _key: 'm3', key: 'advisor', value: 'Dr. B' },
          ],
        }),
      ],
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['items.0.metadata.0.key']).toBeDefined()
      expect(result.errors['items.0.metadata.2.key']).toBeDefined()
    }
  })

  it('rejects items exceeding the maximum limit', () => {
    const result = validator.validate({
      items: Array.from({ length: EDUCATION_LIMITS.maxItems + 1 }, (_, i) =>
        makeRow({ _key: `k-${i}` }),
      ),
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors.items).toBeDefined()
    }
  })
})

describe('educationsToFormInput & toSyncEducationsPayload', () => {
  it('round-trips API educations, preserves IDs, assigns sortOrder, and strips unsafe metadata keys', () => {
    const apiItem: ApplicantEducation = {
      id: 'edu-1',
      institution: 'University of the Philippines',
      program: 'B.S. in Computer Science',
      location: null,
      startDate: '2018-08-01',
      endDate: null,
      isCurrent: true,
      achievements: 'Dean’s Lister',
      highlights: ['Thesis on distributed systems'],
      sortOrder: 0,
      metadata: { thesisAdvisor: 'Dr. Santos' },
      createdAt: '2026-12-26T00:00:00.000Z',
      updatedAt: '2026-12-26T00:00:00.000Z',
    }

    const form = educationsToFormInput([apiItem])
    expect(form.items[0].id).toBe('edu-1')
    expect(form.items[0].location).toBe('')
    expect(form.items[0].endDate).toBe('')

    const payload = toSyncEducationsPayload({
      items: [
        {
          ...form.items[0],
          institution: '  University of the Philippines  ',
          achievements: '   ',
        },
        makeRow({
          _key: 'new-1',
          id: undefined,
          institution: '  Bootcamp  ',
          program: '   ',
          endDate: '',
        }),
      ],
    })

    expect(payload).toEqual({
      items: [
        {
          id: 'edu-1',
          institution: 'University of the Philippines',
          program: 'B.S. in Computer Science',
          location: null,
          startDate: '2018-08-01',
          endDate: null,
          isCurrent: true,
          achievements: null,
          highlights: ['Thesis on distributed systems'],
          sortOrder: 0,
          metadata: { thesisAdvisor: 'Dr. Santos' },
        },
        {
          institution: 'Bootcamp',
          program: null,
          location: 'Quezon City, Philippines',
          startDate: '2018-08-01',
          endDate: null,
          isCurrent: false,
          achievements: 'Magna Cum Laude',
          highlights: [],
          sortOrder: 1,
          metadata: {},
        },
      ],
    })
  })
})
