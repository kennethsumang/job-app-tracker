import type {
  ApplicantCredential,
  CredentialsFormInput,
  FormCredentialRow,
} from '@/features/app/features/applicant-profile/types'
import {
  CREDENTIAL_LIMITS,
  CredentialsFormValidator,
  credentialsToFormInput,
  toSyncCredentialsPayload,
} from '@/features/app/features/applicant-profile/validators/credentials-form.validator'

function makeRow(
  overrides: Partial<FormCredentialRow> = {},
): FormCredentialRow {
  return {
    _key: 'cred-key-1',
    type: 'CERTIFICATION',
    name: 'AWS Solutions Architect',
    issuingOrganization: 'Amazon Web Services',
    credentialId: 'AWS-SAA-123',
    credentialUrl: 'https://www.credly.com/badges/example',
    issuedAt: '2024-03-15',
    expiresAt: '2027-03-15',
    doesNotExpire: false,
    metadata: [],
    ...overrides,
  }
}

describe('CredentialsFormValidator', () => {
  const validator = new CredentialsFormValidator()

  it('accepts an empty items array', () => {
    const result = validator.validate({ items: [] })
    expect(result.success).toBe(true)
  })

  it('accepts valid certifications and licenses', () => {
    const input: CredentialsFormInput = {
      items: [
        makeRow(),
        makeRow({
          _key: 'cred-key-2',
          type: 'LICENSE',
          name: 'Professional Engineer',
          issuingOrganization: 'PRC',
          credentialId: '',
          credentialUrl: '',
          issuedAt: '',
          expiresAt: '',
          doesNotExpire: true,
        }),
      ],
    }

    const result = validator.validate(input)
    expect(result.success).toBe(true)
  })

  it('rejects missing name/organization, unsafe URLs, and invalid dates', () => {
    const result = validator.validate({
      items: [
        makeRow({
          name: '   ',
          issuingOrganization: '',
          credentialUrl: 'javascript:alert(1)',
          issuedAt: '2026-02-30',
          expiresAt: '2026-13-01',
        }),
      ],
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors['items.0.name']).toBeDefined()
      expect(result.errors['items.0.issuingOrganization']).toBeDefined()
      expect(result.errors['items.0.credentialUrl']).toBeDefined()
      expect(result.errors['items.0.issuedAt']).toBeDefined()
      expect(result.errors['items.0.expiresAt']).toBeDefined()
    }
  })

  it('rejects expiresAt before issuedAt and doesNotExpire=true with non-empty expiresAt', () => {
    const rangeResult = validator.validate({
      items: [makeRow({ issuedAt: '2025-01-01', expiresAt: '2024-01-01' })],
    })
    expect(rangeResult.success).toBe(false)
    if (!rangeResult.success) {
      expect(rangeResult.errors['items.0.expiresAt']).toBeDefined()
    }

    const noExpireResult = validator.validate({
      items: [makeRow({ doesNotExpire: true, expiresAt: '2028-01-01' })],
    })
    expect(noExpireResult.success).toBe(false)
    if (!noExpireResult.success) {
      expect(noExpireResult.errors['items.0.expiresAt']).toBeDefined()
    }
  })

  it('rejects prototype-polluting and duplicate metadata keys', () => {
    const result = validator.validate({
      items: [
        makeRow({
          metadata: [
            { _key: 'm1', key: '__proto__', value: 'bad' },
            { _key: 'm2', key: 'jurisdiction', value: 'PH' },
            { _key: 'm3', key: 'jurisdiction', value: 'US' },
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
      items: Array.from({ length: CREDENTIAL_LIMITS.maxItems + 1 }, (_, i) =>
        makeRow({ _key: `k-${i}` }),
      ),
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.errors.items).toBeDefined()
    }
  })
})

describe('credentialsToFormInput & toSyncCredentialsPayload', () => {
  it('round-trips API credentials, preserves IDs, assigns sortOrder, and clears empty optionals to null', () => {
    const apiItem: ApplicantCredential = {
      id: 'cred-1',
      type: 'CERTIFICATION',
      name: 'AWS Solutions Architect',
      issuingOrganization: 'Amazon Web Services',
      credentialId: null,
      credentialUrl: 'https://www.credly.com/badges/example',
      issuedAt: '2024-03-15',
      expiresAt: null,
      doesNotExpire: true,
      sortOrder: 0,
      metadata: { tier: 'Associate' },
      createdAt: '2026-12-26T00:00:00.000Z',
      updatedAt: '2026-12-26T00:00:00.000Z',
    }

    const form = credentialsToFormInput([apiItem])
    expect(form.items[0].id).toBe('cred-1')
    expect(form.items[0].credentialId).toBe('')
    expect(form.items[0].expiresAt).toBe('')

    const payload = toSyncCredentialsPayload({
      items: [
        {
          ...form.items[0],
          name: '  AWS Solutions Architect  ',
          credentialUrl: '   ',
        },
        makeRow({
          _key: 'new-1',
          id: undefined,
          type: 'LICENSE',
          name: '  PRC License  ',
          issuingOrganization: '  PRC  ',
          credentialUrl: '',
        }),
      ],
    })

    expect(payload).toEqual({
      items: [
        {
          id: 'cred-1',
          type: 'CERTIFICATION',
          name: 'AWS Solutions Architect',
          issuingOrganization: 'Amazon Web Services',
          credentialId: null,
          credentialUrl: null,
          issuedAt: '2024-03-15',
          expiresAt: null,
          doesNotExpire: true,
          sortOrder: 0,
          metadata: { tier: 'Associate' },
        },
        {
          type: 'LICENSE',
          name: 'PRC License',
          issuingOrganization: 'PRC',
          credentialId: 'AWS-SAA-123',
          credentialUrl: null,
          issuedAt: '2024-03-15',
          expiresAt: '2027-03-15',
          doesNotExpire: false,
          sortOrder: 1,
          metadata: {},
        },
      ],
    })
  })
})
