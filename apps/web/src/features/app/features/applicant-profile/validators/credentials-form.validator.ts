import { z } from 'zod'
import type {
  ApplicantCredential,
  CredentialsFormInput,
  CredentialType,
  FormCredentialRow,
  FormMetadataRow,
  SyncCredentialItemPayload,
  SyncCredentialsPayload,
} from '@/features/app/features/applicant-profile/types'
import { isSafeHttpUrl } from '@/features/app/features/applicant-profile/validators/applicant-profile-form.validator'
import {
  FORBIDDEN_METADATA_KEYS,
  isValidIsoDateOnly,
} from '@/features/app/features/applicant-profile/validators/work-experiences-form.validator'
import { BaseValidator } from '@/features/core/base.validator'

export const CREDENTIAL_TYPES: readonly CredentialType[] = [
  'CERTIFICATION',
  'LICENSE',
] as const

export const CREDENTIAL_LIMITS = {
  maxItems: 50,
  nameMax: 200,
  issuingOrganizationMax: 200,
  credentialIdMax: 120,
  credentialUrlMax: 2048,
  maxMetadataEntries: 20,
  metadataKeyMax: 60,
  metadataValueMax: 300,
} as const

const CREDENTIAL_TYPE_SET = new Set<string>(CREDENTIAL_TYPES)

const formMetadataRowSchema = z.object({
  _key: z.string(),
  key: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Detail label is required.',
    })
    .refine(
      (value) => value.trim().length <= CREDENTIAL_LIMITS.metadataKeyMax,
      {
        message: `Detail label must be at most ${CREDENTIAL_LIMITS.metadataKeyMax} characters.`,
      },
    )
    .refine((value) => !FORBIDDEN_METADATA_KEYS.has(value.trim()), {
      message: 'This detail label is reserved and cannot be used.',
    }),
  value: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Detail value is required.',
    })
    .refine(
      (value) => value.trim().length <= CREDENTIAL_LIMITS.metadataValueMax,
      {
        message: `Detail value must be at most ${CREDENTIAL_LIMITS.metadataValueMax} characters.`,
      },
    ),
})

const formCredentialRowSchema = z
  .object({
    _key: z.string(),
    id: z.string().optional(),
    type: z.string().refine((value) => CREDENTIAL_TYPE_SET.has(value), {
      message: 'Select a valid credential type.',
    }) as z.ZodType<CredentialType>,
    name: z
      .string()
      .refine((value) => value.trim().length > 0, {
        message: 'Credential name is required.',
      })
      .refine((value) => value.trim().length <= CREDENTIAL_LIMITS.nameMax, {
        message: `Credential name must be at most ${CREDENTIAL_LIMITS.nameMax} characters.`,
      }),
    issuingOrganization: z
      .string()
      .refine((value) => value.trim().length > 0, {
        message: 'Issuing organization is required.',
      })
      .refine(
        (value) =>
          value.trim().length <= CREDENTIAL_LIMITS.issuingOrganizationMax,
        {
          message: `Issuing organization must be at most ${CREDENTIAL_LIMITS.issuingOrganizationMax} characters.`,
        },
      ),
    credentialId: z
      .string()
      .refine(
        (value) => value.trim().length <= CREDENTIAL_LIMITS.credentialIdMax,
        {
          message: `Credential ID must be at most ${CREDENTIAL_LIMITS.credentialIdMax} characters.`,
        },
      ),
    credentialUrl: z
      .string()
      .refine(
        (value) => value.trim().length <= CREDENTIAL_LIMITS.credentialUrlMax,
        {
          message: `Credential URL must be at most ${CREDENTIAL_LIMITS.credentialUrlMax} characters.`,
        },
      )
      .refine((value) => value.trim().length === 0 || isSafeHttpUrl(value), {
        message: 'Credential URL must be a valid http or https URL.',
      }),
    issuedAt: z
      .string()
      .refine(
        (value) => value.trim().length === 0 || isValidIsoDateOnly(value),
        {
          message: 'Enter a valid issue date in YYYY-MM-DD format.',
        },
      ),
    expiresAt: z
      .string()
      .refine(
        (value) => value.trim().length === 0 || isValidIsoDateOnly(value),
        {
          message: 'Enter a valid expiration date in YYYY-MM-DD format.',
        },
      ),
    doesNotExpire: z.boolean(),
    metadata: z
      .array(formMetadataRowSchema)
      .max(CREDENTIAL_LIMITS.maxMetadataEntries, {
        message: `You can store at most ${CREDENTIAL_LIMITS.maxMetadataEntries} additional details.`,
      }),
  })
  .superRefine((item, ctx) => {
    const issuedAt = item.issuedAt.trim()
    const expiresAt = item.expiresAt.trim()

    if (item.doesNotExpire && expiresAt.length > 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['expiresAt'],
        message:
          'Expiration date must be empty when credential does not expire.',
      })
    } else if (
      issuedAt.length > 0 &&
      expiresAt.length > 0 &&
      isValidIsoDateOnly(issuedAt) &&
      isValidIsoDateOnly(expiresAt) &&
      expiresAt < issuedAt
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['expiresAt'],
        message: 'Expiration date must be on or after issue date.',
      })
    }

    const seenKeys = new Set<string>()
    item.metadata.forEach((entry, metaIndex) => {
      const trimmedKey = entry.key.trim()
      if (trimmedKey.length === 0) return
      if (seenKeys.has(trimmedKey)) {
        ctx.addIssue({
          code: 'custom',
          path: ['metadata', metaIndex, 'key'],
          message: 'Duplicate detail label.',
        })
      } else {
        seenKeys.add(trimmedKey)
      }
    })
  })

/**
 * Client-side validator for the credentials form, aligned with the API's
 * `SyncCredentialsDto` rules.
 */
export class CredentialsFormValidator extends BaseValidator<CredentialsFormInput> {
  protected readonly schema = z.object({
    items: z.array(formCredentialRowSchema).max(CREDENTIAL_LIMITS.maxItems, {
      message: `You can store at most ${CREDENTIAL_LIMITS.maxItems} credentials.`,
    }),
  })
}

function createRowKey(prefix: string, index: number): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`
}

/** Converts API credentials into editable form state with stable React keys. */
export function credentialsToFormInput(
  items: readonly ApplicantCredential[],
): CredentialsFormInput {
  return {
    items: items.map((item, index) => ({
      _key: item.id || createRowKey('cred', index),
      id: item.id,
      type: item.type,
      name: item.name,
      issuingOrganization: item.issuingOrganization,
      credentialId: item.credentialId ?? '',
      credentialUrl: item.credentialUrl ?? '',
      issuedAt: item.issuedAt ?? '',
      expiresAt: item.expiresAt ?? '',
      doesNotExpire: item.doesNotExpire,
      metadata: Object.entries(item.metadata)
        .filter(([key]) => !FORBIDDEN_METADATA_KEYS.has(key))
        .map(([key, value], mIndex) => ({
          _key: createRowKey('meta', mIndex),
          key,
          value,
        })),
    })),
  }
}

function trimToNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed.length === 0 ? null : trimmed
}

function buildSafeMetadataRecord(
  rows: readonly FormMetadataRow[],
): Record<string, string> {
  const entries: [string, string][] = []
  for (const row of rows) {
    const key = row.key.trim()
    const value = row.value.trim()
    if (key.length === 0 || FORBIDDEN_METADATA_KEYS.has(key)) continue
    entries.push([key, value])
  }
  return Object.fromEntries(entries)
}

/**
 * Converts validated form state into the API `PUT /applicant-profiles/me/credentials`
 * payload, preserving existing IDs, omitting IDs on new items, assigning `sortOrder`
 * from list position, trimming strings, and mapping empty optional fields to `null`.
 */
export function toSyncCredentialsPayload(
  input: CredentialsFormInput,
): SyncCredentialsPayload {
  const items: SyncCredentialItemPayload[] = input.items.map((item, index) => ({
    ...(item.id ? { id: item.id } : {}),
    type: item.type,
    name: item.name.trim(),
    issuingOrganization: item.issuingOrganization.trim(),
    credentialId: trimToNull(item.credentialId),
    credentialUrl: trimToNull(item.credentialUrl),
    issuedAt: trimToNull(item.issuedAt),
    expiresAt: item.doesNotExpire ? null : trimToNull(item.expiresAt),
    doesNotExpire: item.doesNotExpire,
    sortOrder: index,
    metadata: buildSafeMetadataRecord(item.metadata),
  }))

  return { items }
}

/** Creates a new empty credential row with a unique React key. */
export function createEmptyCredentialRow(): FormCredentialRow {
  return {
    _key: createRowKey('cred', 0),
    type: 'CERTIFICATION',
    name: '',
    issuingOrganization: '',
    credentialId: '',
    credentialUrl: '',
    issuedAt: '',
    expiresAt: '',
    doesNotExpire: false,
    metadata: [],
  }
}
