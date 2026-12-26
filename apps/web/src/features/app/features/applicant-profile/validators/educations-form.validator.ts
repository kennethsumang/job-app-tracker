import { z } from 'zod'
import type {
  ApplicantEducation,
  EducationsFormInput,
  FormEducationRow,
  FormMetadataRow,
  SyncEducationItemPayload,
  SyncEducationsPayload,
} from '@/features/app/features/applicant-profile/types'
import {
  FORBIDDEN_METADATA_KEYS,
  isValidIsoDateOnly,
} from '@/features/app/features/applicant-profile/validators/work-experiences-form.validator'
import { BaseValidator } from '@/features/core/base.validator'

export const EDUCATION_LIMITS = {
  maxItems: 30,
  institutionMax: 200,
  programMax: 200,
  locationMax: 200,
  achievementsMax: 500,
  maxHighlights: 30,
  highlightMax: 500,
  maxMetadataEntries: 20,
  metadataKeyMax: 60,
  metadataValueMax: 300,
} as const

const formHighlightRowSchema = z.object({
  _key: z.string(),
  value: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Highlight must not be empty.',
    })
    .refine((value) => value.trim().length <= EDUCATION_LIMITS.highlightMax, {
      message: `Each highlight must be at most ${EDUCATION_LIMITS.highlightMax} characters.`,
    }),
})

const formMetadataRowSchema = z.object({
  _key: z.string(),
  key: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Detail label is required.',
    })
    .refine((value) => value.trim().length <= EDUCATION_LIMITS.metadataKeyMax, {
      message: `Detail label must be at most ${EDUCATION_LIMITS.metadataKeyMax} characters.`,
    })
    .refine((value) => !FORBIDDEN_METADATA_KEYS.has(value.trim()), {
      message: 'This detail label is reserved and cannot be used.',
    }),
  value: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Detail value is required.',
    })
    .refine(
      (value) => value.trim().length <= EDUCATION_LIMITS.metadataValueMax,
      {
        message: `Detail value must be at most ${EDUCATION_LIMITS.metadataValueMax} characters.`,
      },
    ),
})

const formEducationRowSchema = z
  .object({
    _key: z.string(),
    id: z.string().optional(),
    institution: z
      .string()
      .refine((value) => value.trim().length > 0, {
        message: 'Institution is required.',
      })
      .refine(
        (value) => value.trim().length <= EDUCATION_LIMITS.institutionMax,
        {
          message: `Institution must be at most ${EDUCATION_LIMITS.institutionMax} characters.`,
        },
      ),
    program: z
      .string()
      .refine((value) => value.trim().length <= EDUCATION_LIMITS.programMax, {
        message: `Program must be at most ${EDUCATION_LIMITS.programMax} characters.`,
      }),
    location: z
      .string()
      .refine((value) => value.trim().length <= EDUCATION_LIMITS.locationMax, {
        message: `Location must be at most ${EDUCATION_LIMITS.locationMax} characters.`,
      }),
    startDate: z
      .string()
      .refine(
        (value) => value.trim().length === 0 || isValidIsoDateOnly(value),
        {
          message: 'Enter a valid start date in YYYY-MM-DD format.',
        },
      ),
    endDate: z
      .string()
      .refine(
        (value) => value.trim().length === 0 || isValidIsoDateOnly(value),
        {
          message: 'Enter a valid end date in YYYY-MM-DD format.',
        },
      ),
    isCurrent: z.boolean(),
    achievements: z
      .string()
      .refine(
        (value) => value.trim().length <= EDUCATION_LIMITS.achievementsMax,
        {
          message: `Achievements must be at most ${EDUCATION_LIMITS.achievementsMax} characters.`,
        },
      ),
    highlights: z
      .array(formHighlightRowSchema)
      .max(EDUCATION_LIMITS.maxHighlights, {
        message: `You can store at most ${EDUCATION_LIMITS.maxHighlights} highlights.`,
      }),
    metadata: z
      .array(formMetadataRowSchema)
      .max(EDUCATION_LIMITS.maxMetadataEntries, {
        message: `You can store at most ${EDUCATION_LIMITS.maxMetadataEntries} additional details.`,
      }),
  })
  .superRefine((item, ctx) => {
    const startDate = item.startDate.trim()
    const endDate = item.endDate.trim()

    if (item.isCurrent && endDate.length > 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date must be empty when marking education as current.',
      })
    } else if (
      startDate.length > 0 &&
      endDate.length > 0 &&
      isValidIsoDateOnly(startDate) &&
      isValidIsoDateOnly(endDate) &&
      endDate < startDate
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date must be on or after start date.',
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
 * Client-side validator for the educations form, aligned with the API's
 * `SyncEducationsDto` rules.
 */
export class EducationsFormValidator extends BaseValidator<EducationsFormInput> {
  protected readonly schema = z.object({
    items: z.array(formEducationRowSchema).max(EDUCATION_LIMITS.maxItems, {
      message: `You can store at most ${EDUCATION_LIMITS.maxItems} educations.`,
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

/** Converts API educations into editable form state with stable React keys. */
export function educationsToFormInput(
  items: readonly ApplicantEducation[],
): EducationsFormInput {
  return {
    items: items.map((item, index) => ({
      _key: item.id || createRowKey('edu', index),
      id: item.id,
      institution: item.institution,
      program: item.program ?? '',
      location: item.location ?? '',
      startDate: item.startDate ?? '',
      endDate: item.endDate ?? '',
      isCurrent: item.isCurrent,
      achievements: item.achievements ?? '',
      highlights: item.highlights.map((value, hIndex) => ({
        _key: createRowKey('highlight', hIndex),
        value,
      })),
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
 * Converts validated form state into the API `PUT /applicant-profiles/me/educations`
 * payload, preserving existing IDs, omitting IDs on new items, assigning `sortOrder`
 * from list position, trimming strings, and mapping empty optional fields to `null`.
 */
export function toSyncEducationsPayload(
  input: EducationsFormInput,
): SyncEducationsPayload {
  const items: SyncEducationItemPayload[] = input.items.map((item, index) => ({
    ...(item.id ? { id: item.id } : {}),
    institution: item.institution.trim(),
    program: trimToNull(item.program),
    location: trimToNull(item.location),
    startDate: trimToNull(item.startDate),
    endDate: item.isCurrent ? null : trimToNull(item.endDate),
    isCurrent: item.isCurrent,
    achievements: trimToNull(item.achievements),
    highlights: item.highlights.map((h) => h.value.trim()),
    sortOrder: index,
    metadata: buildSafeMetadataRecord(item.metadata),
  }))

  return { items }
}

/** Creates a new empty education row with a unique React key. */
export function createEmptyEducationRow(): FormEducationRow {
  return {
    _key: createRowKey('edu', 0),
    institution: '',
    program: '',
    location: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    achievements: '',
    highlights: [],
    metadata: [],
  }
}
