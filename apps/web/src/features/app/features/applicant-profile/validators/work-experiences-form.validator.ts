import { z } from 'zod'
import type {
  ApplicantWorkExperience,
  EmploymentType,
  FormHighlightRow,
  FormMetadataRow,
  FormWorkExperienceRow,
  SyncWorkExperienceItemPayload,
  SyncWorkExperiencesPayload,
  WorkExperiencesFormInput,
  WorkplaceType,
} from '@/features/app/features/applicant-profile/types'
import {
  EMPLOYMENT_TYPES,
  WORKPLACE_TYPES,
} from '@/features/app/features/applications/constants'
import { BaseValidator } from '@/features/core/base.validator'

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export const FORBIDDEN_METADATA_KEYS = new Set([
  '__proto__',
  'constructor',
  'prototype',
])

export const WORK_EXPERIENCE_LIMITS = {
  maxItems: 50,
  companyNameMax: 160,
  jobTitleMax: 160,
  locationMax: 200,
  summaryMax: 5000,
  maxHighlights: 30,
  highlightMax: 500,
  maxMetadataEntries: 20,
  metadataKeyMax: 60,
  metadataValueMax: 300,
} as const

const EMPLOYMENT_TYPE_SET = new Set<string>(EMPLOYMENT_TYPES)
const WORKPLACE_TYPE_SET = new Set<string>(WORKPLACE_TYPES)

/**
 * Returns true only for valid calendar dates in `YYYY-MM-DD` format
 * (rejects non-existent dates such as `2025-02-29` or `2025-02-30`).
 */
export function isValidIsoDateOnly(value: string): boolean {
  const trimmed = value.trim()
  const match = ISO_DATE_PATTERN.exec(trimmed)
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return false

  const parsed = new Date(Date.UTC(year, month - 1, day))
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  )
}

const formHighlightRowSchema = z.object({
  _key: z.string(),
  value: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Highlight must not be empty.',
    })
    .refine(
      (value) => value.trim().length <= WORK_EXPERIENCE_LIMITS.highlightMax,
      {
        message: `Each highlight must be at most ${WORK_EXPERIENCE_LIMITS.highlightMax} characters.`,
      },
    ),
})

const formMetadataRowSchema = z.object({
  _key: z.string(),
  key: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Detail label is required.',
    })
    .refine(
      (value) => value.trim().length <= WORK_EXPERIENCE_LIMITS.metadataKeyMax,
      {
        message: `Detail label must be at most ${WORK_EXPERIENCE_LIMITS.metadataKeyMax} characters.`,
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
      (value) => value.trim().length <= WORK_EXPERIENCE_LIMITS.metadataValueMax,
      {
        message: `Detail value must be at most ${WORK_EXPERIENCE_LIMITS.metadataValueMax} characters.`,
      },
    ),
})

const formWorkExperienceRowSchema = z
  .object({
    _key: z.string(),
    id: z.string().optional(),
    companyName: z
      .string()
      .refine((value) => value.trim().length > 0, {
        message: 'Company name is required.',
      })
      .refine(
        (value) => value.trim().length <= WORK_EXPERIENCE_LIMITS.companyNameMax,
        {
          message: `Company name must be at most ${WORK_EXPERIENCE_LIMITS.companyNameMax} characters.`,
        },
      ),
    jobTitle: z
      .string()
      .refine((value) => value.trim().length > 0, {
        message: 'Job title is required.',
      })
      .refine(
        (value) => value.trim().length <= WORK_EXPERIENCE_LIMITS.jobTitleMax,
        {
          message: `Job title must be at most ${WORK_EXPERIENCE_LIMITS.jobTitleMax} characters.`,
        },
      ),
    employmentType: z
      .string()
      .refine((value) => value === '' || EMPLOYMENT_TYPE_SET.has(value), {
        message: 'Select a valid employment type.',
      }) as z.ZodType<EmploymentType | ''>,
    workplaceType: z
      .string()
      .refine((value) => value === '' || WORKPLACE_TYPE_SET.has(value), {
        message: 'Select a valid workplace type.',
      }) as z.ZodType<WorkplaceType | ''>,
    location: z
      .string()
      .refine(
        (value) => value.trim().length <= WORK_EXPERIENCE_LIMITS.locationMax,
        {
          message: `Location must be at most ${WORK_EXPERIENCE_LIMITS.locationMax} characters.`,
        },
      ),
    startDate: z
      .string()
      .refine((value) => value.trim().length > 0, {
        message: 'Start date is required.',
      })
      .refine((value) => isValidIsoDateOnly(value), {
        message: 'Enter a valid start date in YYYY-MM-DD format.',
      }),
    endDate: z
      .string()
      .refine(
        (value) => value.trim().length === 0 || isValidIsoDateOnly(value),
        {
          message: 'Enter a valid end date in YYYY-MM-DD format.',
        },
      ),
    isCurrent: z.boolean(),
    summary: z
      .string()
      .refine(
        (value) => value.trim().length <= WORK_EXPERIENCE_LIMITS.summaryMax,
        {
          message: `Summary must be at most ${WORK_EXPERIENCE_LIMITS.summaryMax} characters.`,
        },
      ),
    highlights: z
      .array(formHighlightRowSchema)
      .max(WORK_EXPERIENCE_LIMITS.maxHighlights, {
        message: `You can store at most ${WORK_EXPERIENCE_LIMITS.maxHighlights} highlights.`,
      }),
    metadata: z
      .array(formMetadataRowSchema)
      .max(WORK_EXPERIENCE_LIMITS.maxMetadataEntries, {
        message: `You can store at most ${WORK_EXPERIENCE_LIMITS.maxMetadataEntries} additional details.`,
      }),
  })
  .superRefine((item, ctx) => {
    const startDate = item.startDate.trim()
    const endDate = item.endDate.trim()

    if (item.isCurrent && endDate.length > 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date must be empty when marking a role as current.',
      })
    } else if (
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
 * Client-side validator for the work experiences form, aligned with the API's
 * `SyncWorkExperiencesDto` rules.
 */
export class WorkExperiencesFormValidator extends BaseValidator<WorkExperiencesFormInput> {
  protected readonly schema = z.object({
    items: z
      .array(formWorkExperienceRowSchema)
      .max(WORK_EXPERIENCE_LIMITS.maxItems, {
        message: `You can store at most ${WORK_EXPERIENCE_LIMITS.maxItems} work experiences.`,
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

/** Converts API work experiences into editable form state with stable React keys. */
export function workExperiencesToFormInput(
  items: readonly ApplicantWorkExperience[],
): WorkExperiencesFormInput {
  return {
    items: items.map((item, index) => ({
      _key: item.id || createRowKey('exp', index),
      id: item.id,
      companyName: item.companyName,
      jobTitle: item.jobTitle,
      employmentType: item.employmentType ?? '',
      workplaceType: item.workplaceType ?? '',
      location: item.location ?? '',
      startDate: item.startDate,
      endDate: item.endDate ?? '',
      isCurrent: item.isCurrent,
      summary: item.summary ?? '',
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
 * Converts validated form state into the API `PUT /applicant-profiles/me/work-experiences`
 * payload, preserving existing IDs, omitting IDs on new items, assigning `sortOrder`
 * from list position, trimming strings, and mapping empty optional fields to `null`.
 */
export function toSyncWorkExperiencesPayload(
  input: WorkExperiencesFormInput,
): SyncWorkExperiencesPayload {
  const items: SyncWorkExperienceItemPayload[] = input.items.map(
    (item, index) => {
      const payloadItem: SyncWorkExperienceItemPayload = {
        ...(item.id ? { id: item.id } : {}),
        companyName: item.companyName.trim(),
        jobTitle: item.jobTitle.trim(),
        employmentType: item.employmentType === '' ? null : item.employmentType,
        workplaceType: item.workplaceType === '' ? null : item.workplaceType,
        location: trimToNull(item.location),
        startDate: item.startDate.trim(),
        endDate: item.isCurrent ? null : trimToNull(item.endDate),
        isCurrent: item.isCurrent,
        summary: trimToNull(item.summary),
        highlights: item.highlights.map((h) => h.value.trim()),
        sortOrder: index,
        metadata: buildSafeMetadataRecord(item.metadata),
      }
      return payloadItem
    },
  )

  return { items }
}

/** Creates a new empty work experience row with a unique React key. */
export function createEmptyWorkExperienceRow(): FormWorkExperienceRow {
  return {
    _key: createRowKey('exp', 0),
    companyName: '',
    jobTitle: '',
    employmentType: '',
    workplaceType: '',
    location: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    summary: '',
    highlights: [],
    metadata: [],
  }
}

/** Creates a new empty highlight row with a unique React key. */
export function createEmptyHighlightRow(): FormHighlightRow {
  return {
    _key: createRowKey('highlight', 0),
    value: '',
  }
}

/** Creates a new empty metadata row with a unique React key. */
export function createEmptyMetadataRow(): FormMetadataRow {
  return {
    _key: createRowKey('meta', 0),
    key: '',
    value: '',
  }
}
