import type { SerializedEditorState, SerializedLexicalNode } from 'lexical'
import type { FullApplicantProfile } from '@/features/app/features/applicant-profile'
import { resolveDataFieldLabel } from '@/features/app/features/resume/lib/data-field-labels'
import {
  extractPlainTextFromLexical,
  redactApplicantProfileForRating,
  refreshTemplateDataFieldLabels,
  resolveResumeTemplate,
} from '@/features/app/features/resume/lib/template-resolver'
import type { SerializedDataFieldNode } from '@/features/app/features/resume/nodes/DataFieldNode'
import type { SerializedDataListFieldNode } from '@/features/app/features/resume/nodes/DataListFieldNode'
import type {
  InlineDataFieldRef,
  ListDataFieldRef,
} from '@/features/app/features/resume/types/data-fields'

function buildProfile(
  overrides: Partial<FullApplicantProfile> = {},
): FullApplicantProfile {
  return {
    id: 'profile-1',
    fullName: 'Ada Lovelace',
    headline: 'Staff Engineer',
    summary: 'Builds reliable systems.',
    email: 'ada@example.com',
    phone: '555-0100',
    location: 'London',
    links: [{ label: 'GitHub', url: 'https://github.com/ada' }],
    customFields: [{ label: 'Clearance', value: 'Public Trust' }],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    workExperiences: [
      {
        id: 'work-1',
        companyName: 'New Acme Corp',
        jobTitle: 'Principal Engineer',
        employmentType: 'FULL_TIME',
        workplaceType: 'REMOTE',
        location: 'London',
        startDate: '2023-01-01',
        endDate: null,
        isCurrent: true,
        summary: 'Led platform engineering.',
        highlights: ['Reduced latency by 40%'],
        sortOrder: 0,
        metadata: { team: 'Core' },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    educations: [
      {
        id: 'edu-1',
        institution: 'Oxford University',
        program: 'BSc Computer Science',
        location: 'Oxford',
        startDate: '2016-09-01',
        endDate: '2020-06-01',
        isCurrent: false,
        achievements: 'First Class Honours',
        highlights: ['Dean List'],
        sortOrder: 0,
        metadata: { gpa: '4.0' },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    credentials: [
      {
        id: 'cred-1',
        type: 'CERTIFICATION',
        name: 'AWS Solutions Architect Pro',
        issuingOrganization: 'Amazon Web Services',
        credentialId: 'AWS-123',
        credentialUrl: 'https://aws.amazon.com/verify/123',
        issuedAt: '2025-01-01',
        expiresAt: null,
        doesNotExpire: true,
        sortOrder: 0,
        metadata: { level: 'Professional' },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    skills: [],
    ...overrides,
  }
}

function makeDataFieldNode(
  fieldRef: InlineDataFieldRef,
  label: string,
): SerializedDataFieldNode {
  return {
    type: 'data-field',
    version: 1,
    fieldRef,
    label,
    text: label,
    detail: 0,
    format: 0,
    mode: 'token',
    style: '',
  }
}

function makeDataListFieldNode(
  fieldRef: ListDataFieldRef,
  label: string,
): SerializedDataListFieldNode {
  return {
    type: 'data-list-field',
    version: 1,
    fieldRef,
    label,
  }
}

function wrapInEditorState(
  children: SerializedLexicalNode[],
): SerializedEditorState {
  return {
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children,
    },
  }
}

function wrapParagraph(
  children: SerializedLexicalNode[],
): SerializedLexicalNode {
  return {
    type: 'paragraph',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    textFormat: 0,
    textStyle: '',
    children,
  } as SerializedLexicalNode
}

describe('refreshTemplateDataFieldLabels', () => {
  it('updates stale inline and list labels for edited work experience, education, and credential records', () => {
    const profile = buildProfile()
    const workTitleNode = makeDataFieldNode(
      { source: 'workExperience', recordId: 'work-1', field: 'jobTitle' },
      'Old Acme · Job Title',
    )
    const workMetaNode = makeDataFieldNode(
      {
        source: 'workExperience',
        recordId: 'work-1',
        field: 'metadata',
        metadataKey: 'team',
      },
      'Old Acme · team',
    )
    const workHighlightsNode = makeDataListFieldNode(
      { source: 'workExperience', recordId: 'work-1', field: 'highlights' },
      'Old Acme · Highlights',
    )
    const eduProgramNode = makeDataFieldNode(
      { source: 'education', recordId: 'edu-1', field: 'program' },
      'Old College · Program',
    )
    const eduHighlightsNode = makeDataListFieldNode(
      { source: 'education', recordId: 'edu-1', field: 'highlights' },
      'Old College · Highlights',
    )
    const credOrgNode = makeDataFieldNode(
      {
        source: 'credential',
        recordId: 'cred-1',
        field: 'issuingOrganization',
      },
      'Old AWS Cert · Issuing Organization',
    )
    const credMetaNode = makeDataFieldNode(
      {
        source: 'credential',
        recordId: 'cred-1',
        field: 'metadata',
        metadataKey: 'level',
      },
      'Old AWS Cert · level',
    )

    const input = wrapInEditorState([
      wrapParagraph([
        workTitleNode,
        workMetaNode,
        eduProgramNode,
        credOrgNode,
        credMetaNode,
      ]),
      workHighlightsNode,
      eduHighlightsNode,
    ])

    const refreshed = refreshTemplateDataFieldLabels(input, profile)
    const [paragraph, refreshedWorkList, refreshedEduList] =
      refreshed.root.children
    const refreshedInline = (
      paragraph as { children: SerializedDataFieldNode[] }
    ).children

    expect(refreshedInline[0].label).toBe('New Acme Corp · Job Title')
    expect(refreshedInline[0].text).toBe('New Acme Corp · Job Title')
    expect(refreshedInline[1].label).toBe('New Acme Corp · team')
    expect(refreshedInline[1].text).toBe('New Acme Corp · team')
    expect(refreshedInline[2].label).toBe('Oxford University · Program')
    expect(refreshedInline[2].text).toBe('Oxford University · Program')
    expect(refreshedInline[3].label).toBe(
      'AWS Solutions Architect Pro · Issuing Organization',
    )
    expect(refreshedInline[3].text).toBe(
      'AWS Solutions Architect Pro · Issuing Organization',
    )
    expect(refreshedInline[4].label).toBe('AWS Solutions Architect Pro · level')
    expect(refreshedInline[4].text).toBe('AWS Solutions Architect Pro · level')

    expect((refreshedWorkList as SerializedDataListFieldNode).label).toBe(
      'New Acme Corp · Highlights',
    )
    expect((refreshedEduList as SerializedDataListFieldNode).label).toBe(
      'Oxford University · Highlights',
    )

    // Original input is not mutated
    expect(workTitleNode.label).toBe('Old Acme · Job Title')
  })

  it('preserves existing labels when a referenced record no longer exists', () => {
    const profile = buildProfile({
      workExperiences: [],
      educations: [],
      credentials: [],
    })

    const input = wrapInEditorState([
      wrapParagraph([
        makeDataFieldNode(
          {
            source: 'workExperience',
            recordId: 'deleted-work',
            field: 'jobTitle',
          },
          'Deleted Co · Job Title',
        ),
        makeDataFieldNode(
          {
            source: 'credential',
            recordId: 'deleted-cred',
            field: 'name',
          },
          'Deleted Cert · Name',
        ),
      ]),
      makeDataListFieldNode(
        {
          source: 'education',
          recordId: 'deleted-edu',
          field: 'highlights',
        },
        'Deleted School · Highlights',
      ),
    ])

    const refreshed = refreshTemplateDataFieldLabels(input, profile)

    expect(refreshed).toBe(input)
  })

  it('returns the original editor state reference when all labels are already up to date', () => {
    const profile = buildProfile()
    const input = wrapInEditorState([
      wrapParagraph([
        makeDataFieldNode(
          { source: 'profile', field: 'fullName' },
          'Full Name',
        ),
        makeDataFieldNode(
          { source: 'workExperience', recordId: 'work-1', field: 'jobTitle' },
          'New Acme Corp · Job Title',
        ),
      ]),
      makeDataListFieldNode(
        { source: 'education', recordId: 'edu-1', field: 'highlights' },
        'Oxford University · Highlights',
      ),
    ])

    const refreshed = refreshTemplateDataFieldLabels(input, profile)

    expect(refreshed).toBe(input)
  })
})

describe('redactApplicantProfileForRating', () => {
  it('replaces populated PII fields with placeholders while preserving resume content', () => {
    const profile = buildProfile()
    const redacted = redactApplicantProfileForRating(profile)

    expect(redacted.fullName).toBe('[REDACTED_NAME]')
    expect(redacted.email).toBe('[REDACTED_EMAIL]')
    expect(redacted.phone).toBe('[REDACTED_PHONE]')
    expect(redacted.location).toBe('[REDACTED_LOCATION]')
    expect(redacted.links).toEqual([{ label: 'GitHub', url: '[REDACTED_URL]' }])
    expect(redacted.credentials[0].credentialId).toBe('[REDACTED_ID]')
    expect(redacted.credentials[0].credentialUrl).toBe('[REDACTED_URL]')

    // Non-PII evaluation fields stay intact
    expect(redacted.headline).toBe('Staff Engineer')
    expect(redacted.summary).toBe('Builds reliable systems.')
    expect(redacted.workExperiences).toEqual(profile.workExperiences)
    expect(redacted.educations).toEqual(profile.educations)
    expect(redacted.credentials[0].name).toBe('AWS Solutions Architect Pro')
  })

  it('keeps null or empty PII fields unmasked so missing fields are not misreported as present', () => {
    const profile = buildProfile({
      fullName: null,
      email: '   ',
      phone: null,
      location: null,
      links: [{ label: 'Portfolio', url: '' }],
      credentials: [
        {
          ...buildProfile().credentials[0],
          credentialId: null,
          credentialUrl: null,
        },
      ],
    })

    const redacted = redactApplicantProfileForRating(profile)

    expect(redacted.fullName).toBeNull()
    expect(redacted.email).toBe('   ')
    expect(redacted.phone).toBeNull()
    expect(redacted.location).toBeNull()
    expect(redacted.links[0].url).toBe('')
    expect(redacted.credentials[0].credentialId).toBeNull()
    expect(redacted.credentials[0].credentialUrl).toBeNull()
  })

  it('resolves a template using redacted profile placeholders without leaking raw PII', () => {
    const profile = buildProfile()
    const template = wrapInEditorState([
      wrapParagraph([
        makeDataFieldNode(
          { source: 'profile', field: 'fullName' },
          'Full Name',
        ),
        makeDataFieldNode({ source: 'profile', field: 'email' }, 'Email'),
        makeDataFieldNode({ source: 'profile', field: 'phone' }, 'Phone'),
        makeDataFieldNode(
          { source: 'profileLink', label: 'GitHub', prop: 'url' },
          'GitHub · URL',
        ),
        makeDataFieldNode(
          { source: 'workExperience', recordId: 'work-1', field: 'jobTitle' },
          'New Acme Corp · Job Title',
        ),
      ]),
    ])

    const resolved = resolveResumeTemplate(
      template,
      redactApplicantProfileForRating(profile),
    )
    const plainText = extractPlainTextFromLexical(resolved)

    expect(plainText).toContain('[REDACTED_NAME]')
    expect(plainText).toContain('[REDACTED_EMAIL]')
    expect(plainText).toContain('[REDACTED_PHONE]')
    expect(plainText).toContain('[REDACTED_URL]')
    expect(plainText).toContain('Principal Engineer')
    expect(plainText).not.toContain('Ada Lovelace')
    expect(plainText).not.toContain('ada@example.com')
    expect(plainText).not.toContain('555-0100')
    expect(plainText).not.toContain('https://github.com/ada')
  })
})

describe('skills data fields in resume templates', () => {
  const skillsProfile = buildProfile({
    skills: [
      {
        id: 'skill-1',
        name: 'TypeScript',
        category: 'Languages',
        proficiency: 'EXPERT',
        sortOrder: 0,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'skill-2',
        name: 'Python',
        category: 'Languages',
        proficiency: 'ADVANCED',
        sortOrder: 1,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'skill-3',
        name: 'React',
        category: 'Frameworks & Libraries',
        proficiency: 'EXPERT',
        sortOrder: 2,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'skill-4',
        name: 'Custom Internal Tool',
        category: null,
        proficiency: null,
        sortOrder: 3,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
  })

  it('resolves inline all-skills, category, and uncategorized skill fields', () => {
    const template = wrapInEditorState([
      wrapParagraph([
        makeDataFieldNode({ source: 'skills', scope: 'all' }, 'All Skills'),
      ]),
      wrapParagraph([
        makeDataFieldNode(
          { source: 'skills', scope: 'category', category: 'languages' },
          'Skills · Languages',
        ),
      ]),
      wrapParagraph([
        makeDataFieldNode(
          { source: 'skills', scope: 'category', category: null },
          'Skills · Uncategorized',
        ),
      ]),
      wrapParagraph([
        makeDataFieldNode(
          { source: 'skills', scope: 'category', category: 'Missing' },
          'Skills · Missing',
        ),
      ]),
    ])

    const resolved = resolveResumeTemplate(template, skillsProfile)
    const plainText = extractPlainTextFromLexical(resolved)

    expect(plainText).toContain('TypeScript, Python, React, Custom Internal Tool')
    expect(plainText).toContain('TypeScript, Python')
    expect(plainText).toContain('Custom Internal Tool')
    expect(plainText).toContain('[Skills · Missing]')
  })

  it('resolves block-level byCategory and all skills list fields', () => {
    const template = wrapInEditorState([
      makeDataListFieldNode(
        { source: 'skills', field: 'byCategory' },
        'Skills · By Category',
      ),
      makeDataListFieldNode(
        { source: 'skills', field: 'all' },
        'Skills · All',
      ),
    ])

    const resolved = resolveResumeTemplate(template, skillsProfile)
    const plainText = extractPlainTextFromLexical(resolved)

    expect(plainText).toContain('Languages: TypeScript, Python')
    expect(plainText).toContain('Frameworks & Libraries: React')
    expect(plainText).toContain('Other: Custom Internal Tool')
  })

  it('computes human-readable chip labels for skills data fields', () => {
    expect(
      resolveDataFieldLabel({ source: 'skills', scope: 'all' }, skillsProfile),
    ).toBe('All Skills')
    expect(
      resolveDataFieldLabel(
        { source: 'skills', scope: 'category', category: 'Languages' },
        skillsProfile,
      ),
    ).toBe('Skills · Languages')
    expect(
      resolveDataFieldLabel(
        { source: 'skills', scope: 'category', category: null },
        skillsProfile,
      ),
    ).toBe('Skills · Uncategorized')
    expect(
      resolveDataFieldLabel(
        { source: 'skills', field: 'byCategory' },
        skillsProfile,
      ),
    ).toBe('Skills · By Category')
    expect(
      resolveDataFieldLabel({ source: 'skills', field: 'all' }, skillsProfile),
    ).toBe('Skills · All')
  })
})
