/** An external link associated with an applicant profile. */
export interface ApplicantProfileLink {
  label: string
  url: string
  type?: string
}

/** A custom label/value pair associated with an applicant profile. */
export interface ApplicantProfileCustomField {
  label: string
  value: string
}

/** Authenticated user's applicant profile returned by the API. */
export interface ApplicantProfile {
  id: string
  fullName: string | null
  headline: string | null
  summary: string | null
  email: string | null
  phone: string | null
  location: string | null
  links: ApplicantProfileLink[]
  customFields: ApplicantProfileCustomField[]
  createdAt: string
  updatedAt: string
}

/** Partial payload accepted by `PATCH /applicant-profiles/me`. */
export interface UpdateApplicantProfilePayload {
  fullName?: string | null
  headline?: string | null
  summary?: string | null
  email?: string | null
  phone?: string | null
  location?: string | null
  links?: ApplicantProfileLink[]
  customFields?: ApplicantProfileCustomField[]
}

/** Client-side editable row for an external link with a stable React key. */
export interface FormLinkRow {
  _key: string
  label: string
  url: string
  type: string
}

/** Client-side editable row for a custom field with a stable React key. */
export interface FormCustomFieldRow {
  _key: string
  label: string
  value: string
}

/** Raw string-based form state for editing the applicant profile. */
export interface ApplicantProfileFormInput {
  fullName: string
  headline: string
  summary: string
  email: string
  phone: string
  location: string
  links: FormLinkRow[]
  customFields: FormCustomFieldRow[]
}
