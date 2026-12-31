import type {
  EmploymentType,
  WorkplaceType,
} from '@/features/app/features/applications/services/applications.service'

export type { EmploymentType, WorkplaceType }

/** Valid tab keys supported by `/app/profile`. */
export type ApplicantProfileTab =
  | 'profile'
  | 'work-experiences'
  | 'educations'
  | 'credentials'
  | 'skills'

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

/** A single work experience entry returned by the API. */
export interface ApplicantWorkExperience {
  id: string
  companyName: string
  jobTitle: string
  employmentType: EmploymentType | null
  workplaceType: WorkplaceType | null
  location: string | null
  startDate: string
  endDate: string | null
  isCurrent: boolean
  summary: string | null
  highlights: string[]
  sortOrder: number
  metadata: Record<string, string>
  createdAt: string
  updatedAt: string
}

/** Item payload accepted inside `PUT /applicant-profiles/me/work-experiences`. */
export interface SyncWorkExperienceItemPayload {
  id?: string
  companyName: string
  jobTitle: string
  employmentType?: EmploymentType | null
  workplaceType?: WorkplaceType | null
  location?: string | null
  startDate: string
  endDate?: string | null
  isCurrent?: boolean
  summary?: string | null
  highlights?: string[]
  sortOrder?: number
  metadata?: Record<string, string>
}

/** Atomic sync payload accepted by `PUT /applicant-profiles/me/work-experiences`. */
export interface SyncWorkExperiencesPayload {
  items: SyncWorkExperienceItemPayload[]
}

/** Client-side editable highlight bullet with a stable React key. */
export interface FormHighlightRow {
  _key: string
  value: string
}

/** Client-side editable metadata entry with a stable React key. */
export interface FormMetadataRow {
  _key: string
  key: string
  value: string
}

/** Client-side editable row for a work experience entry with a stable React key. */
export interface FormWorkExperienceRow {
  _key: string
  /** Preserved server ID for existing rows; undefined for newly added rows. */
  id?: string
  companyName: string
  jobTitle: string
  employmentType: EmploymentType | ''
  workplaceType: WorkplaceType | ''
  location: string
  startDate: string
  endDate: string
  isCurrent: boolean
  summary: string
  highlights: FormHighlightRow[]
  metadata: FormMetadataRow[]
}

/** Raw form state for editing the work experiences collection. */
export interface WorkExperiencesFormInput {
  items: FormWorkExperienceRow[]
}

/** A single education entry returned by the API. */
export interface ApplicantEducation {
  id: string
  institution: string
  program: string | null
  location: string | null
  startDate: string | null
  endDate: string | null
  isCurrent: boolean
  achievements: string | null
  highlights: string[]
  sortOrder: number
  metadata: Record<string, string>
  createdAt: string
  updatedAt: string
}

/** Item payload accepted inside `PUT /applicant-profiles/me/educations`. */
export interface SyncEducationItemPayload {
  id?: string
  institution: string
  program?: string | null
  location?: string | null
  startDate?: string | null
  endDate?: string | null
  isCurrent?: boolean
  achievements?: string | null
  highlights?: string[]
  sortOrder?: number
  metadata?: Record<string, string>
}

/** Atomic sync payload accepted by `PUT /applicant-profiles/me/educations`. */
export interface SyncEducationsPayload {
  items: SyncEducationItemPayload[]
}

/** Client-side editable row for an education entry with a stable React key. */
export interface FormEducationRow {
  _key: string
  /** Preserved server ID for existing rows; undefined for newly added rows. */
  id?: string
  institution: string
  program: string
  location: string
  startDate: string
  endDate: string
  isCurrent: boolean
  achievements: string
  highlights: FormHighlightRow[]
  metadata: FormMetadataRow[]
}

/** Raw form state for editing the educations collection. */
export interface EducationsFormInput {
  items: FormEducationRow[]
}

/** Supported credential categories matching the API `credential_type` enum. */
export type CredentialType = 'CERTIFICATION' | 'LICENSE'

/** A single credential (certification or license) entry returned by the API. */
export interface ApplicantCredential {
  id: string
  type: CredentialType
  name: string
  issuingOrganization: string
  credentialId: string | null
  credentialUrl: string | null
  issuedAt: string | null
  expiresAt: string | null
  doesNotExpire: boolean
  sortOrder: number
  metadata: Record<string, string>
  createdAt: string
  updatedAt: string
}

/** Item payload accepted inside `PUT /applicant-profiles/me/credentials`. */
export interface SyncCredentialItemPayload {
  id?: string
  type: CredentialType
  name: string
  issuingOrganization: string
  credentialId?: string | null
  credentialUrl?: string | null
  issuedAt?: string | null
  expiresAt?: string | null
  doesNotExpire?: boolean
  sortOrder?: number
  metadata?: Record<string, string>
}

/** Atomic sync payload accepted by `PUT /applicant-profiles/me/credentials`. */
export interface SyncCredentialsPayload {
  items: SyncCredentialItemPayload[]
}

/** Client-side editable row for a credential entry with a stable React key. */
export interface FormCredentialRow {
  _key: string
  /** Preserved server ID for existing rows; undefined for newly added rows. */
  id?: string
  type: CredentialType
  name: string
  issuingOrganization: string
  credentialId: string
  credentialUrl: string
  issuedAt: string
  expiresAt: string
  doesNotExpire: boolean
  metadata: FormMetadataRow[]
}

/** Raw form state for editing the credentials collection. */
export interface CredentialsFormInput {
  items: FormCredentialRow[]
}

/** Supported skill proficiency levels matching the API `skill_proficiency` enum. */
export type SkillProficiency =
  | 'BEGINNER'
  | 'INTERMEDIATE'
  | 'ADVANCED'
  | 'EXPERT'

/** A single skill entry returned by the API. */
export interface ApplicantSkill {
  id: string
  name: string
  category: string | null
  proficiency: SkillProficiency | null
  sortOrder: number
  createdAt: string
  updatedAt: string
}

/** Item payload accepted inside `PUT /applicant-profiles/me/skills`. */
export interface SyncSkillItemPayload {
  id?: string
  name: string
  category?: string | null
  proficiency?: SkillProficiency | null
  sortOrder?: number
}

/** Atomic sync payload accepted by `PUT /applicant-profiles/me/skills`. */
export interface SyncSkillsPayload {
  items: SyncSkillItemPayload[]
}

/** Client-side editable row for a skill entry with a stable React key. */
export interface FormSkillRow {
  _key: string
  /** Preserved server ID for existing rows; undefined for newly added rows. */
  id?: string
  name: string
  category: string
  proficiency: SkillProficiency | ''
}

/** Raw form state for editing the skills collection. */
export interface SkillsFormInput {
  items: FormSkillRow[]
}

/**
 * Composite applicant profile including all related collections
 * returned by `GET /applicant-profiles/me/full`.
 */
export interface FullApplicantProfile extends ApplicantProfile {
  workExperiences: ApplicantWorkExperience[]
  educations: ApplicantEducation[]
  credentials: ApplicantCredential[]
  skills: ApplicantSkill[]
}
