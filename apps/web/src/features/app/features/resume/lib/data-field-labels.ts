import type {
  ApplicantCredential,
  ApplicantEducation,
  ApplicantWorkExperience,
  FullApplicantProfile,
} from '@/features/app/features/applicant-profile'
import type {
  CredentialInlineField,
  DataFieldRef,
  EducationInlineField,
  ProfileScalarField,
  WorkExperienceInlineField,
} from '../types/data-fields'

export const PROFILE_SCALAR_FIELDS: readonly {
  field: ProfileScalarField
  label: string
}[] = [
  { field: 'fullName', label: 'Full Name' },
  { field: 'headline', label: 'Headline' },
  { field: 'summary', label: 'Summary' },
  { field: 'email', label: 'Email' },
  { field: 'phone', label: 'Phone' },
  { field: 'location', label: 'Location' },
]

export const WORK_EXPERIENCE_SCALAR_FIELDS: readonly {
  field: Exclude<WorkExperienceInlineField, 'metadata'>
  label: string
}[] = [
  { field: 'jobTitle', label: 'Job Title' },
  { field: 'companyName', label: 'Company' },
  { field: 'dateRange', label: 'Date Range' },
  { field: 'startDate', label: 'Start Date' },
  { field: 'endDate', label: 'End Date' },
  { field: 'location', label: 'Location' },
  { field: 'employmentType', label: 'Employment Type' },
  { field: 'workplaceType', label: 'Workplace Type' },
  { field: 'summary', label: 'Summary' },
]

export const EDUCATION_SCALAR_FIELDS: readonly {
  field: Exclude<EducationInlineField, 'metadata'>
  label: string
}[] = [
  { field: 'institution', label: 'Institution' },
  { field: 'program', label: 'Program' },
  { field: 'dateRange', label: 'Date Range' },
  { field: 'startDate', label: 'Start Date' },
  { field: 'endDate', label: 'End Date' },
  { field: 'location', label: 'Location' },
  { field: 'achievements', label: 'Achievements' },
]

export const CREDENTIAL_SCALAR_FIELDS: readonly {
  field: Exclude<CredentialInlineField, 'metadata'>
  label: string
}[] = [
  { field: 'name', label: 'Name' },
  { field: 'issuingOrganization', label: 'Issuing Organization' },
  { field: 'type', label: 'Type' },
  { field: 'credentialId', label: 'Credential ID' },
  { field: 'credentialUrl', label: 'Credential URL' },
  { field: 'issuedAt', label: 'Issued Date' },
  { field: 'expiresAt', label: 'Expiration Date' },
]

const PROFILE_FIELD_LABEL_MAP: Record<ProfileScalarField, string> =
  Object.fromEntries(
    PROFILE_SCALAR_FIELDS.map(({ field, label }) => [field, label]),
  ) as Record<ProfileScalarField, string>

const WORK_EXPERIENCE_FIELD_LABEL_MAP: Record<
  Exclude<WorkExperienceInlineField, 'metadata'>,
  string
> = Object.fromEntries(
  WORK_EXPERIENCE_SCALAR_FIELDS.map(({ field, label }) => [field, label]),
) as Record<Exclude<WorkExperienceInlineField, 'metadata'>, string>

const EDUCATION_FIELD_LABEL_MAP: Record<
  Exclude<EducationInlineField, 'metadata'>,
  string
> = Object.fromEntries(
  EDUCATION_SCALAR_FIELDS.map(({ field, label }) => [field, label]),
) as Record<Exclude<EducationInlineField, 'metadata'>, string>

const CREDENTIAL_FIELD_LABEL_MAP: Record<
  Exclude<CredentialInlineField, 'metadata'>,
  string
> = Object.fromEntries(
  CREDENTIAL_SCALAR_FIELDS.map(({ field, label }) => [field, label]),
) as Record<Exclude<CredentialInlineField, 'metadata'>, string>

/** Pre-indexed lookup maps for resolving record-based data field labels in O(1). */
export interface ProfileRecordLookup {
  workExperiences: Map<string, ApplicantWorkExperience>
  educations: Map<string, ApplicantEducation>
  credentials: Map<string, ApplicantCredential>
}

/** Builds O(1) lookup maps by record ID for a `FullApplicantProfile`. */
export function createProfileRecordLookup(
  profile: FullApplicantProfile,
): ProfileRecordLookup {
  return {
    workExperiences: new Map(
      profile.workExperiences.map((entry) => [entry.id, entry]),
    ),
    educations: new Map(profile.educations.map((entry) => [entry.id, entry])),
    credentials: new Map(profile.credentials.map((entry) => [entry.id, entry])),
  }
}

function resolveWorkExperienceLabel(
  ref: Extract<DataFieldRef, { source: 'workExperience' }>,
  profile: FullApplicantProfile,
  lookup?: ProfileRecordLookup,
): string | null {
  const entry = lookup
    ? lookup.workExperiences.get(ref.recordId)
    : profile.workExperiences.find((item) => item.id === ref.recordId)
  if (!entry) return null
  if (ref.field === 'highlights') {
    return `${entry.companyName} · Highlights`
  }
  if (ref.field === 'metadata') {
    return `${entry.companyName} · ${ref.metadataKey ?? 'Metadata'}`
  }
  return `${entry.companyName} · ${WORK_EXPERIENCE_FIELD_LABEL_MAP[ref.field]}`
}

function resolveEducationLabel(
  ref: Extract<DataFieldRef, { source: 'education' }>,
  profile: FullApplicantProfile,
  lookup?: ProfileRecordLookup,
): string | null {
  const entry = lookup
    ? lookup.educations.get(ref.recordId)
    : profile.educations.find((item) => item.id === ref.recordId)
  if (!entry) return null
  if (ref.field === 'highlights') {
    return `${entry.institution} · Highlights`
  }
  if (ref.field === 'metadata') {
    return `${entry.institution} · ${ref.metadataKey ?? 'Metadata'}`
  }
  return `${entry.institution} · ${EDUCATION_FIELD_LABEL_MAP[ref.field]}`
}

function resolveCredentialLabel(
  ref: Extract<DataFieldRef, { source: 'credential' }>,
  profile: FullApplicantProfile,
  lookup?: ProfileRecordLookup,
): string | null {
  const entry = lookup
    ? lookup.credentials.get(ref.recordId)
    : profile.credentials.find((item) => item.id === ref.recordId)
  if (!entry) return null
  if (ref.field === 'metadata') {
    return `${entry.name} · ${ref.metadataKey ?? 'Metadata'}`
  }
  return `${entry.name} · ${CREDENTIAL_FIELD_LABEL_MAP[ref.field]}`
}

/**
 * Computes the current human-readable chip label for a data field reference
 * against the latest `FullApplicantProfile`.
 *
 * Returns `null` when a record-backed reference (`workExperience`, `education`,
 * `credential`) points to a record that no longer exists, so callers can keep
 * the saved fallback label.
 */
export function resolveDataFieldLabel(
  ref: DataFieldRef,
  profile: FullApplicantProfile,
  lookup?: ProfileRecordLookup,
): string | null {
  switch (ref.source) {
    case 'profile':
      return PROFILE_FIELD_LABEL_MAP[ref.field] ?? null

    case 'profileLink':
      if (ref.prop === 'url') return `${ref.label} URL`
      if (ref.prop === 'type') return `${ref.label} Type`
      return ref.label

    case 'profileCustomField':
      return ref.label

    case 'workExperience':
      return resolveWorkExperienceLabel(ref, profile, lookup)

    case 'education':
      return resolveEducationLabel(ref, profile, lookup)

    case 'credential':
      return resolveCredentialLabel(ref, profile, lookup)

    case 'skills':
      if ('field' in ref) {
        return ref.field === 'byCategory'
          ? 'Skills · By Category'
          : 'Skills · All'
      }
      if (ref.scope === 'all') {
        return 'All Skills'
      }
      return ref.category?.trim()
        ? `Skills · ${ref.category.trim()}`
        : 'Skills · Uncategorized'
  }
}
