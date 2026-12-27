import type { ApplicantProfile } from '@/features/app/features/applicant-profile'
import type { ApplicantProfileFieldKey } from '../nodes/DataFieldNode'

const SUPPORTED_FIELD_KEYS: ReadonlySet<string> = new Set<
  ApplicantProfileFieldKey
>(['fullName', 'headline', 'summary', 'email', 'phone', 'location'])

/** Type guard checking whether a field key is a supported scalar applicant profile field. */
export function isSupportedDataFieldKey(
  fieldKey: string,
): fieldKey is ApplicantProfileFieldKey {
  return SUPPORTED_FIELD_KEYS.has(fieldKey)
}

/**
 * Resolves the display value for a single applicant profile data field,
 * falling back to `[label]` when the profile field is empty or unset.
 */
export function resolveDataFieldValue(
  fieldKey: ApplicantProfileFieldKey,
  label: string,
  profile: ApplicantProfile,
): string {
  const raw = profile[fieldKey]
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw
  }
  return `[${label}]`
}
