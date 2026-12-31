/** Scalar fields supported directly on `ApplicantProfile`. */
export type ProfileScalarField =
  | 'fullName'
  | 'headline'
  | 'summary'
  | 'email'
  | 'phone'
  | 'location'

/** Scalar/computed fields supported on an `ApplicantWorkExperience` entry. */
export type WorkExperienceInlineField =
  | 'companyName'
  | 'jobTitle'
  | 'employmentType'
  | 'workplaceType'
  | 'location'
  | 'startDate'
  | 'endDate'
  | 'dateRange'
  | 'summary'
  | 'metadata'

/** Scalar/computed fields supported on an `ApplicantEducation` entry. */
export type EducationInlineField =
  | 'institution'
  | 'program'
  | 'location'
  | 'startDate'
  | 'endDate'
  | 'dateRange'
  | 'achievements'
  | 'metadata'

/** Scalar fields supported on an `ApplicantCredential` entry. */
export type CredentialInlineField =
  | 'type'
  | 'name'
  | 'issuingOrganization'
  | 'credentialId'
  | 'credentialUrl'
  | 'issuedAt'
  | 'expiresAt'
  | 'metadata'

/** Structured reference to an inline (single text) applicant profile data field. */
export type InlineDataFieldRef =
  | { source: 'profile'; field: ProfileScalarField }
  | { source: 'profileLink'; label: string; prop: 'label' | 'url' | 'type' }
  | { source: 'profileCustomField'; label: string; prop: 'label' | 'value' }
  | {
      source: 'workExperience'
      recordId: string
      field: WorkExperienceInlineField
      metadataKey?: string
    }
  | {
      source: 'education'
      recordId: string
      field: EducationInlineField
      metadataKey?: string
    }
  | {
      source: 'credential'
      recordId: string
      field: CredentialInlineField
      metadataKey?: string
    }
  | { source: 'skills'; scope: 'all' }
  | { source: 'skills'; scope: 'category'; category: string | null }

/** Structured reference to a block-level bullet list data field (`string[]`). */
export type ListDataFieldRef =
  | { source: 'workExperience'; recordId: string; field: 'highlights' }
  | { source: 'education'; recordId: string; field: 'highlights' }
  | { source: 'skills'; field: 'byCategory' | 'all' }

/** Union of all inline and block-list data field references. */
export type DataFieldRef = InlineDataFieldRef | ListDataFieldRef

/** Concrete selectable field entry surfaced in the `#` typeahead menu. */
export type DataFieldCatalogItem =
  | {
      id: string
      kind: 'inline'
      ref: InlineDataFieldRef
      /** Short label shown inside a drill-down menu (e.g. "Job Title"). */
      shortLabel: string
      /** Descriptive label rendered on the inserted chip (e.g. "Acme Corp · Job Title"). */
      chipLabel: string
      /** Secondary monospace hint shown in the menu. */
      hint: string
      searchText: string
    }
  | {
      id: string
      kind: 'list'
      ref: ListDataFieldRef
      shortLabel: string
      chipLabel: string
      hint: string
      searchText: string
    }
