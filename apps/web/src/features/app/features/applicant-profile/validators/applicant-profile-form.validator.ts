import { z } from 'zod'
import type {
  ApplicantProfile,
  ApplicantProfileFormInput,
  UpdateApplicantProfilePayload,
} from '@/features/app/features/applicant-profile/types'
import { BaseValidator } from '@/features/core/base.validator'

export const APPLICANT_PROFILE_LIMITS = {
  fullNameMax: 120,
  headlineMax: 200,
  summaryMax: 5000,
  emailMax: 254,
  phoneMax: 30,
  locationMax: 200,
  maxLinks: 20,
  linkLabelMax: 60,
  linkUrlMax: 2048,
  linkTypeMax: 40,
  maxCustomFields: 30,
  customFieldLabelMax: 80,
  customFieldValueMax: 500,
} as const

const PHONE_PATTERN = /^\+?[0-9\s().-]{7,30}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Returns true only for syntactically valid `http:` or `https:` URLs,
 * rejecting `javascript:`, `data:`, `file:`, and protocol-less values.
 */
export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim()
  if (trimmed.length === 0) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

const formLinkRowSchema = z.object({
  _key: z.string(),
  label: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Link label is required.',
    })
    .refine(
      (value) => value.trim().length <= APPLICANT_PROFILE_LIMITS.linkLabelMax,
      {
        message: `Link label must be at most ${APPLICANT_PROFILE_LIMITS.linkLabelMax} characters.`,
      },
    ),
  url: z
    .string()
    .refine(
      (value) => value.trim().length <= APPLICANT_PROFILE_LIMITS.linkUrlMax,
      {
        message: `Link URL must be at most ${APPLICANT_PROFILE_LIMITS.linkUrlMax} characters.`,
      },
    )
    .refine((value) => isSafeHttpUrl(value), {
      message: 'Link URL must be a valid http or https URL.',
    }),
  type: z
    .string()
    .refine(
      (value) => value.trim().length <= APPLICANT_PROFILE_LIMITS.linkTypeMax,
      {
        message: `Link type must be at most ${APPLICANT_PROFILE_LIMITS.linkTypeMax} characters.`,
      },
    ),
})

const formCustomFieldRowSchema = z.object({
  _key: z.string(),
  label: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Custom field label is required.',
    })
    .refine(
      (value) =>
        value.trim().length <= APPLICANT_PROFILE_LIMITS.customFieldLabelMax,
      {
        message: `Custom field label must be at most ${APPLICANT_PROFILE_LIMITS.customFieldLabelMax} characters.`,
      },
    ),
  value: z
    .string()
    .refine((value) => value.trim().length > 0, {
      message: 'Custom field value is required.',
    })
    .refine(
      (value) =>
        value.trim().length <= APPLICANT_PROFILE_LIMITS.customFieldValueMax,
      {
        message: `Custom field value must be at most ${APPLICANT_PROFILE_LIMITS.customFieldValueMax} characters.`,
      },
    ),
})

/**
 * Client-side validator for the applicant profile form, aligned with the API's
 * `UpdateApplicantProfileDto` rules.
 */
export class ApplicantProfileFormValidator extends BaseValidator<ApplicantProfileFormInput> {
  protected readonly schema = z.object({
    fullName: z
      .string()
      .refine(
        (value) => value.trim().length <= APPLICANT_PROFILE_LIMITS.fullNameMax,
        {
          message: `Full name must be at most ${APPLICANT_PROFILE_LIMITS.fullNameMax} characters.`,
        },
      ),
    headline: z
      .string()
      .refine(
        (value) => value.trim().length <= APPLICANT_PROFILE_LIMITS.headlineMax,
        {
          message: `Headline must be at most ${APPLICANT_PROFILE_LIMITS.headlineMax} characters.`,
        },
      ),
    summary: z
      .string()
      .refine(
        (value) => value.trim().length <= APPLICANT_PROFILE_LIMITS.summaryMax,
        {
          message: `Summary must be at most ${APPLICANT_PROFILE_LIMITS.summaryMax} characters.`,
        },
      ),
    email: z
      .string()
      .refine(
        (value) => value.trim().length <= APPLICANT_PROFILE_LIMITS.emailMax,
        {
          message: `Email must be at most ${APPLICANT_PROFILE_LIMITS.emailMax} characters.`,
        },
      )
      .refine(
        (value) => value.trim() === '' || EMAIL_PATTERN.test(value.trim()),
        {
          message: 'Enter a valid email address.',
        },
      ),
    phone: z
      .string()
      .refine(
        (value) => value.trim().length <= APPLICANT_PROFILE_LIMITS.phoneMax,
        {
          message: `Phone number must be at most ${APPLICANT_PROFILE_LIMITS.phoneMax} characters.`,
        },
      )
      .refine(
        (value) => value.trim() === '' || PHONE_PATTERN.test(value.trim()),
        {
          message:
            'Phone number must be 7 to 30 characters and contain only digits, spaces, parentheses, hyphens, dots, or a leading +.',
        },
      ),
    location: z
      .string()
      .refine(
        (value) => value.trim().length <= APPLICANT_PROFILE_LIMITS.locationMax,
        {
          message: `Location must be at most ${APPLICANT_PROFILE_LIMITS.locationMax} characters.`,
        },
      ),
    links: z.array(formLinkRowSchema).max(APPLICANT_PROFILE_LIMITS.maxLinks, {
      message: `You can store at most ${APPLICANT_PROFILE_LIMITS.maxLinks} links.`,
    }),
    customFields: z
      .array(formCustomFieldRowSchema)
      .max(APPLICANT_PROFILE_LIMITS.maxCustomFields, {
        message: `You can store at most ${APPLICANT_PROFILE_LIMITS.maxCustomFields} custom fields.`,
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

/** Converts an API `ApplicantProfile` into editable form state with stable row keys. */
export function profileToFormInput(
  profile: ApplicantProfile,
): ApplicantProfileFormInput {
  return {
    fullName: profile.fullName ?? '',
    headline: profile.headline ?? '',
    summary: profile.summary ?? '',
    email: profile.email ?? '',
    phone: profile.phone ?? '',
    location: profile.location ?? '',
    links: profile.links.map((link, index) => ({
      _key: createRowKey('link', index),
      label: link.label,
      url: link.url,
      type: link.type ?? '',
    })),
    customFields: profile.customFields.map((field, index) => ({
      _key: createRowKey('field', index),
      label: field.label,
      value: field.value,
    })),
  }
}

function trimToNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed.length === 0 ? null : trimmed
}

/**
 * Converts validated form state into the API `PATCH /applicant-profiles/me`
 * payload, trimming strings and mapping empty scalar inputs to `null`.
 */
export function toUpdateApplicantProfilePayload(
  input: ApplicantProfileFormInput,
): UpdateApplicantProfilePayload {
  return {
    fullName: trimToNull(input.fullName),
    headline: trimToNull(input.headline),
    summary: trimToNull(input.summary),
    email: trimToNull(input.email),
    phone: trimToNull(input.phone),
    location: trimToNull(input.location),
    links: input.links.map((link) => {
      const trimmedType = link.type.trim()
      return {
        label: link.label.trim(),
        url: link.url.trim(),
        ...(trimmedType.length > 0 ? { type: trimmedType } : {}),
      }
    }),
    customFields: input.customFields.map((field) => ({
      label: field.label.trim(),
      value: field.value.trim(),
    })),
  }
}

/** Creates a new empty link row with a unique key. */
export function createEmptyLinkRow(): ApplicantProfileFormInput['links'][number] {
  return {
    _key: createRowKey('link', 0),
    label: '',
    url: '',
    type: '',
  }
}

/** Creates a new empty custom field row with a unique key. */
export function createEmptyCustomFieldRow(): ApplicantProfileFormInput['customFields'][number] {
  return {
    _key: createRowKey('field', 0),
    label: '',
    value: '',
  }
}
