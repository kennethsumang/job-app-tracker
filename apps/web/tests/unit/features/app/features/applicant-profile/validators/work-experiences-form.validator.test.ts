import type {
  ApplicantWorkExperience,
  FormWorkExperienceRow,
  WorkExperiencesFormInput,
} from '@/features/app/features/applicant-profile/types'
import {
  isValidIsoDateOnly,
  toSyncWorkExperiencesPayload,
  WORK_EXPERIENCE_LIMITS,
  WorkExperiencesFormValidator,
  workExperiencesToFormInput,
} from '@/features/app/features/applicant-profile/validators/work-experiences-form.validator'

function makeRow(
  overrides: Partial<FormWorkExperienceRow> = {},
): FormWorkExperienceRow {
  return {
    _key: 'exp-1',
    id: 'we_1',
    companyName: 'Acme Corp',
    jobTitle: 'Senior Software Engineer',
    employmentType: 'FULL_TIME',
    workplaceType: 'REMOTE',
    location: 'Manila, Philippines',
    startDate: '2024-01-01',
    endDate: '2025-12-01',
    isCurrent: false,
    summary: 'Built scalable services.',
    highlights: [{ _key: 'h-1', value: 'Reduced latency by 40%' }],
    metadata: [{ _key: 'm-1', key: 'techStack', value: 'TypeScript, NestJS' }],
    ...overrides,
  }
}

function makeForm(
  items: FormWorkExperienceRow[] = [],
): WorkExperiencesFormInput {
  return { items }
}

describe('isValidIsoDateOnly', () => {
  it.each(['2024-01-01', '2024-02-29', '1999-12-31'])(
    'accepts valid calendar date %s',
    (date) => {
      expect(isValidIsoDateOnly(date)).toBe(true)
    },
  )

  it.each([
    '',
    '2024-1-1',
    '2025-02-29',
    '2025-02-30',
    '2025-13-01',
    '2025-00-10',
    '01/01/2024',
    '2024-01-01T00:00:00Z',
  ])('rejects invalid date %j', (date) => {
    expect(isValidIsoDateOnly(date)).toBe(false)
  })
})

describe('WorkExperiencesFormValidator', () => {
  const validator = new WorkExperiencesFormValidator()

  it('accepts an empty items list', () => {
    const result = validator.validate(makeForm([]))
    expect(result.success).toBe(true)
  })

  it('accepts valid past and current roles', () => {
    const result = validator.validate(
      makeForm([
        makeRow(),
        makeRow({
          _key: 'exp-2',
          id: undefined,
          companyName: 'Globex',
          jobTitle: 'Staff Engineer',
          employmentType: '',
          workplaceType: '',
          location: '',
          startDate: '2026-01-01',
          endDate: '',
          isCurrent: true,
          summary: '',
          highlights: [],
          metadata: [],
        }),
      ]),
    )
    expect(result.success).toBe(true)
  })

  it('rejects missing required fields (companyName, jobTitle, startDate)', () => {
    const result = validator.validate(
      makeForm([
        makeRow({
          companyName: '   ',
          jobTitle: '',
          startDate: '',
        }),
      ]),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['items.0.companyName']).toBeDefined()
      expect(result.errors['items.0.jobTitle']).toBeDefined()
      expect(result.errors['items.0.startDate']).toBeDefined()
    }
  })

  it('rejects endDate when isCurrent is true', () => {
    const result = validator.validate(
      makeForm([
        makeRow({
          isCurrent: true,
          endDate: '2025-06-01',
        }),
      ]),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['items.0.endDate']).toBeDefined()
    }
  })

  it('rejects endDate earlier than startDate', () => {
    const result = validator.validate(
      makeForm([
        makeRow({
          startDate: '2025-06-01',
          endDate: '2025-05-31',
          isCurrent: false,
        }),
      ]),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['items.0.endDate']).toBeDefined()
    }
  })

  it('rejects scalar fields exceeding maximum lengths', () => {
    const result = validator.validate(
      makeForm([
        makeRow({
          companyName: 'a'.repeat(WORK_EXPERIENCE_LIMITS.companyNameMax + 1),
          jobTitle: 'a'.repeat(WORK_EXPERIENCE_LIMITS.jobTitleMax + 1),
          location: 'a'.repeat(WORK_EXPERIENCE_LIMITS.locationMax + 1),
          summary: 'a'.repeat(WORK_EXPERIENCE_LIMITS.summaryMax + 1),
        }),
      ]),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['items.0.companyName']).toBeDefined()
      expect(result.errors['items.0.jobTitle']).toBeDefined()
      expect(result.errors['items.0.location']).toBeDefined()
      expect(result.errors['items.0.summary']).toBeDefined()
    }
  })

  it('rejects empty or oversized highlights and highlights over max count', () => {
    const result = validator.validate(
      makeForm([
        makeRow({
          highlights: [
            { _key: 'h-0', value: '   ' },
            {
              _key: 'h-1',
              value: 'x'.repeat(WORK_EXPERIENCE_LIMITS.highlightMax + 1),
            },
          ],
        }),
      ]),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['items.0.highlights.0.value']).toBeDefined()
      expect(result.errors['items.0.highlights.1.value']).toBeDefined()
    }

    const tooMany = validator.validate(
      makeForm([
        makeRow({
          highlights: Array.from(
            { length: WORK_EXPERIENCE_LIMITS.maxHighlights + 1 },
            (_, i) => ({ _key: `h-${i}`, value: `Highlight ${i}` }),
          ),
        }),
      ]),
    )
    expect(tooMany.success).toBe(false)
    if (!tooMany.success) {
      expect(tooMany.errors['items.0.highlights']).toBeDefined()
    }
  })

  it('rejects forbidden prototype keys, duplicate keys, and empty metadata entries', () => {
    const result = validator.validate(
      makeForm([
        makeRow({
          metadata: [
            { _key: 'm-0', key: '__proto__', value: 'polluted' },
            { _key: 'm-1', key: 'constructor', value: 'polluted' },
            { _key: 'm-2', key: 'prototype', value: 'polluted' },
            { _key: 'm-3', key: 'teamSize', value: '8' },
            { _key: 'm-4', key: '  teamSize  ', value: '10' },
            { _key: 'm-5', key: '', value: '' },
          ],
        }),
      ]),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['items.0.metadata.0.key']).toBeDefined()
      expect(result.errors['items.0.metadata.1.key']).toBeDefined()
      expect(result.errors['items.0.metadata.2.key']).toBeDefined()
      expect(result.errors['items.0.metadata.4.key']).toBeDefined()
      expect(result.errors['items.0.metadata.5.key']).toBeDefined()
      expect(result.errors['items.0.metadata.5.value']).toBeDefined()
    }
  })

  it('rejects more than 50 work experiences', () => {
    const result = validator.validate(
      makeForm(
        Array.from({ length: WORK_EXPERIENCE_LIMITS.maxItems + 1 }, (_, i) =>
          makeRow({ _key: `exp-${i}`, id: `we_${i}` }),
        ),
      ),
    )

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors.items).toBeDefined()
    }
  })
})

describe('workExperiencesToFormInput & toSyncWorkExperiencesPayload', () => {
  it('round-trips API work experiences and normalizes payloads', () => {
    const apiItems: ApplicantWorkExperience[] = [
      {
        id: 'we_existing',
        companyName: 'Acme Corp',
        jobTitle: 'Senior Engineer',
        employmentType: 'FULL_TIME',
        workplaceType: 'REMOTE',
        location: 'Manila',
        startDate: '2024-01-01',
        endDate: null,
        isCurrent: true,
        summary: 'Core platform work.',
        highlights: ['Shipped v2'],
        sortOrder: 0,
        metadata: { teamSize: '8' },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ]

    const form = workExperiencesToFormInput(apiItems)
    expect(form.items).toHaveLength(1)
    expect(form.items[0].id).toBe('we_existing')
    expect(form.items[0].endDate).toBe('')
    expect(form.items[0].highlights[0].value).toBe('Shipped v2')
    expect(form.items[0].metadata[0]).toMatchObject({
      key: 'teamSize',
      value: '8',
    })

    // Add a newly created role (no `id`) with whitespace to verify trimming & sortOrder
    const combined: WorkExperiencesFormInput = {
      items: [
        form.items[0],
        makeRow({
          _key: 'exp-new',
          id: undefined,
          companyName: '  Globex  ',
          jobTitle: '  Frontend Engineer  ',
          employmentType: '',
          workplaceType: '',
          location: '   ',
          startDate: '2022-05-01',
          endDate: '2023-12-31',
          isCurrent: false,
          summary: '   ',
          highlights: [{ _key: 'h-new', value: '  Built design system  ' }],
          metadata: [
            { _key: 'm-new', key: '  stack  ', value: '  React  ' },
            { _key: 'm-bad', key: '__proto__', value: 'ignored' },
          ],
        }),
      ],
    }

    const payload = toSyncWorkExperiencesPayload(combined)
    expect(payload).toEqual({
      items: [
        {
          id: 'we_existing',
          companyName: 'Acme Corp',
          jobTitle: 'Senior Engineer',
          employmentType: 'FULL_TIME',
          workplaceType: 'REMOTE',
          location: 'Manila',
          startDate: '2024-01-01',
          endDate: null,
          isCurrent: true,
          summary: 'Core platform work.',
          highlights: ['Shipped v2'],
          sortOrder: 0,
          metadata: { teamSize: '8' },
        },
        {
          companyName: 'Globex',
          jobTitle: 'Frontend Engineer',
          employmentType: null,
          workplaceType: null,
          location: null,
          startDate: '2022-05-01',
          endDate: '2023-12-31',
          isCurrent: false,
          summary: null,
          highlights: ['Built design system'],
          sortOrder: 1,
          metadata: { stack: 'React' },
        },
      ],
    })
    expect('id' in payload.items[1]).toBe(false)
  })
})
