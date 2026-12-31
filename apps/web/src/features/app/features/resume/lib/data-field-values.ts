import dayjs from 'dayjs'
import type {
  ApplicantCredential,
  ApplicantEducation,
  ApplicantSkill,
  ApplicantWorkExperience,
  FullApplicantProfile,
} from '@/features/app/features/applicant-profile'
import type { InlineDataFieldRef, ListDataFieldRef } from '../types/data-fields'

const ENUM_DISPLAY_LABELS: Record<string, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
  TEMPORARY: 'Temporary',
  FREELANCE: 'Freelance',
  REMOTE: 'Remote',
  HYBRID: 'Hybrid',
  ONSITE: 'On-site',
  CERTIFICATION: 'Certification',
  LICENSE: 'License',
}

function normalizeLabel(value: string): string {
  return value.trim().toLowerCase()
}

function formatDateValue(rawDate: string | null | undefined): string {
  if (!rawDate) return ''
  const parsed = dayjs(rawDate)
  return parsed.isValid() ? parsed.format('MMM YYYY') : rawDate
}

function formatDateRange(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  isCurrent: boolean,
): string {
  const start = formatDateValue(startDate)
  const end = isCurrent ? 'Present' : formatDateValue(endDate)
  if (start && end) return `${start} – ${end}`
  return start || end
}

function formatEnumValue(value: string | null | undefined): string {
  if (!value) return ''
  return ENUM_DISPLAY_LABELS[value] ?? value
}

function resolveWorkExperienceField(
  entry: ApplicantWorkExperience,
  field: Extract<InlineDataFieldRef, { source: 'workExperience' }>['field'],
  metadataKey?: string,
): string | null | undefined {
  switch (field) {
    case 'companyName':
      return entry.companyName
    case 'jobTitle':
      return entry.jobTitle
    case 'employmentType':
      return formatEnumValue(entry.employmentType)
    case 'workplaceType':
      return formatEnumValue(entry.workplaceType)
    case 'location':
      return entry.location
    case 'startDate':
      return formatDateValue(entry.startDate)
    case 'endDate':
      return entry.isCurrent ? 'Present' : formatDateValue(entry.endDate)
    case 'dateRange':
      return formatDateRange(entry.startDate, entry.endDate, entry.isCurrent)
    case 'summary':
      return entry.summary
    case 'metadata':
      return metadataKey ? entry.metadata[metadataKey] : undefined
  }
}

function resolveEducationField(
  entry: ApplicantEducation,
  field: Extract<InlineDataFieldRef, { source: 'education' }>['field'],
  metadataKey?: string,
): string | null | undefined {
  switch (field) {
    case 'institution':
      return entry.institution
    case 'program':
      return entry.program
    case 'location':
      return entry.location
    case 'startDate':
      return formatDateValue(entry.startDate)
    case 'endDate':
      return entry.isCurrent ? 'Present' : formatDateValue(entry.endDate)
    case 'dateRange':
      return formatDateRange(entry.startDate, entry.endDate, entry.isCurrent)
    case 'achievements':
      return entry.achievements
    case 'metadata':
      return metadataKey ? entry.metadata[metadataKey] : undefined
  }
}

function resolveCredentialField(
  entry: ApplicantCredential,
  field: Extract<InlineDataFieldRef, { source: 'credential' }>['field'],
  metadataKey?: string,
): string | null | undefined {
  switch (field) {
    case 'type':
      return formatEnumValue(entry.type)
    case 'name':
      return entry.name
    case 'issuingOrganization':
      return entry.issuingOrganization
    case 'credentialId':
      return entry.credentialId
    case 'credentialUrl':
      return entry.credentialUrl
    case 'issuedAt':
      return formatDateValue(entry.issuedAt)
    case 'expiresAt':
      return entry.doesNotExpire
        ? 'No expiration'
        : formatDateValue(entry.expiresAt)
    case 'metadata':
      return metadataKey ? entry.metadata[metadataKey] : undefined
  }
}

function resolveSkillsInlineValue(
  ref: Extract<InlineDataFieldRef, { source: 'skills' }>,
  skills: readonly ApplicantSkill[],
): string | undefined {
  const matching =
    ref.scope === 'all'
      ? skills
      : skills.filter((skill) => {
          const skillCategory = skill.category?.trim() ?? ''
          if (ref.category === null || ref.category.trim().length === 0) {
            return skillCategory.length === 0
          }
          return normalizeLabel(skillCategory) === normalizeLabel(ref.category)
        })

  const names = matching
    .map((skill) => skill.name.trim())
    .filter((name) => name.length > 0)

  return names.length > 0 ? names.join(', ') : undefined
}

function resolveSkillsByCategoryList(
  skills: readonly ApplicantSkill[],
): string[] {
  const groups = new Map<string, { label: string; names: string[] }>()
  const uncategorized: string[] = []

  for (const skill of skills) {
    const name = skill.name.trim()
    if (!name) continue

    const category = skill.category?.trim() ?? ''
    if (!category) {
      uncategorized.push(name)
      continue
    }

    const key = normalizeLabel(category)
    const existing = groups.get(key)
    if (existing) {
      existing.names.push(name)
    } else {
      groups.set(key, { label: category, names: [name] })
    }
  }

  const lines = Array.from(groups.values()).map(
    ({ label, names }) => `${label}: ${names.join(', ')}`,
  )

  if (uncategorized.length > 0) {
    lines.push(
      lines.length > 0
        ? `Other: ${uncategorized.join(', ')}`
        : uncategorized.join(', '),
    )
  }

  return lines
}

function resolveRawInlineValue(
  ref: InlineDataFieldRef,
  profile: FullApplicantProfile,
): string | null | undefined {
  switch (ref.source) {
    case 'profile':
      return profile[ref.field]
    case 'profileLink': {
      const target = normalizeLabel(ref.label)
      const link = profile.links.find(
        (item) => normalizeLabel(item.label) === target,
      )
      return link?.[ref.prop]
    }
    case 'profileCustomField': {
      const target = normalizeLabel(ref.label)
      const field = profile.customFields.find(
        (item) => normalizeLabel(item.label) === target,
      )
      return field?.[ref.prop]
    }
    case 'workExperience': {
      const entry = profile.workExperiences.find(
        (item) => item.id === ref.recordId,
      )
      if (!entry) return undefined
      return resolveWorkExperienceField(entry, ref.field, ref.metadataKey)
    }
    case 'education': {
      const entry = profile.educations.find((item) => item.id === ref.recordId)
      if (!entry) return undefined
      return resolveEducationField(entry, ref.field, ref.metadataKey)
    }
    case 'credential': {
      const entry = profile.credentials.find((item) => item.id === ref.recordId)
      if (!entry) return undefined
      return resolveCredentialField(entry, ref.field, ref.metadataKey)
    }
    case 'skills':
      return resolveSkillsInlineValue(ref, profile.skills)
  }
}

/**
 * Resolves the display string for any inline data field reference,
 * falling back to `[label]` when missing or empty.
 */
export function resolveInlineFieldValue(
  ref: InlineDataFieldRef,
  label: string,
  profile: FullApplicantProfile,
): string {
  const raw = resolveRawInlineValue(ref, profile)
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw
  }
  return `[${label}]`
}

/**
 * Resolves a block-level list data field reference (e.g. `highlights`)
 * into its array of non-empty bullet strings.
 */
export function resolveListFieldValues(
  ref: ListDataFieldRef,
  profile: FullApplicantProfile,
): string[] {
  if (ref.source === 'workExperience') {
    const entry = profile.workExperiences.find(
      (item) => item.id === ref.recordId,
    )
    return (entry?.highlights ?? []).filter((item) => item.trim().length > 0)
  }

  if (ref.source === 'education') {
    const entry = profile.educations.find((item) => item.id === ref.recordId)
    return (entry?.highlights ?? []).filter((item) => item.trim().length > 0)
  }

  if (ref.source === 'skills') {
    if (ref.field === 'byCategory') {
      return resolveSkillsByCategoryList(profile.skills)
    }
    return profile.skills
      .map((skill) => skill.name.trim())
      .filter((name) => name.length > 0)
  }

  return []
}
