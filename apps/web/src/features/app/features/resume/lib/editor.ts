import { $isListNode } from '@lexical/list'
import {
  $createHeadingNode,
  $isHeadingNode,
  type HeadingTagType,
} from '@lexical/rich-text'
import {
  $getSelectionStyleValueForProperty,
  $patchStyleText,
  $setBlocksType,
} from '@lexical/selection'
import {
  $createParagraphNode,
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  type ElementFormatType,
} from 'lexical'
import type {
  ApplicantCredential,
  ApplicantEducation,
  ApplicantWorkExperience,
  FullApplicantProfile,
} from '@/features/app/features/applicant-profile'
import type {
  DataFieldCatalogItem,
  ProfileScalarField,
} from '../types/data-fields'

export type TextBlockType = 'paragraph' | HeadingTagType
export type BlockType = TextBlockType | 'bullet' | 'number'
export type Alignment = 'left' | 'center' | 'right' | 'justify'

export const HEADING_OPTIONS: readonly TextBlockType[] = [
  'paragraph',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
]

export const FONT_SIZE_OPTIONS: readonly string[] = [
  '',
  '10px',
  '12px',
  '14px',
  '16px',
  '18px',
  '20px',
  '24px',
  '28px',
  '32px',
]

export interface EditorSelectionFormatState {
  isBold: boolean
  isItalic: boolean
  isUnderline: boolean
  isStrikethrough: boolean
  blockType: BlockType
  fontSize: string
  alignment: Alignment
}

/** A navigable drill-down group inside the `#` data-field typeahead menu. */
export interface DataFieldMenuGroup {
  id: string
  label: string
  subtitle?: string
  items: DataFieldCatalogItem[]
  subgroups?: DataFieldMenuGroup[]
}

export interface DataFieldCatalog {
  profileItems: DataFieldCatalogItem[]
  groups: DataFieldMenuGroup[]
  allItems: DataFieldCatalogItem[]
}

const PROFILE_SCALAR_FIELDS: readonly {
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

/** Normalizes a Lexical `ElementFormatType` to one of the four toolbar alignments. */
export function normalizeAlignment(formatType: ElementFormatType): Alignment {
  if (
    formatType === 'center' ||
    formatType === 'right' ||
    formatType === 'justify'
  ) {
    return formatType
  }
  return 'left'
}

/**
 * Reads formatting state (marks, block type, font size, alignment) from the
 * active Lexical range selection. Must be called inside `editor.read` / `editorState.read`.
 */
export function readSelectionFormatState(): EditorSelectionFormatState | null {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) return null

  const anchorNode = selection.anchor.getNode()
  const topElement =
    anchorNode.getKey() === 'root'
      ? anchorNode
      : anchorNode.getTopLevelElementOrThrow()

  let blockType: BlockType = 'paragraph'
  if ($isHeadingNode(topElement)) {
    blockType = topElement.getTag()
  } else if ($isListNode(topElement)) {
    blockType = topElement.getListType() === 'number' ? 'number' : 'bullet'
  }

  const parent = anchorNode.getParent()
  const alignmentNode = $isElementNode(parent) ? parent : topElement
  const alignment = $isElementNode(alignmentNode)
    ? normalizeAlignment(alignmentNode.getFormatType())
    : 'left'

  const fontSize = $getSelectionStyleValueForProperty(
    selection,
    'font-size',
    '',
  )

  return {
    isBold: selection.hasFormat('bold'),
    isItalic: selection.hasFormat('italic'),
    isUnderline: selection.hasFormat('underline'),
    isStrikethrough: selection.hasFormat('strikethrough'),
    blockType,
    fontSize,
    alignment,
  }
}

/**
 * Applies a paragraph or heading block type to the current Lexical selection.
 * Must be called inside `editor.update`.
 */
export function applyBlockTypeToSelection(target: TextBlockType): void {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) return

  if (target === 'paragraph') {
    $setBlocksType(selection, () => $createParagraphNode())
  } else {
    $setBlocksType(selection, () => $createHeadingNode(target))
  }
}

/**
 * Applies or clears an inline `font-size` style on the current Lexical selection.
 * Must be called inside `editor.update`.
 */
export function applyFontSizeToSelection(fontSize: string): void {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) return

  $patchStyleText(selection, {
    'font-size': fontSize || null,
  })
}

function buildWorkExperienceGroup(
  entry: ApplicantWorkExperience,
): DataFieldMenuGroup {
  const prefix = entry.companyName
  const scalarFields: {
    field:
      | 'jobTitle'
      | 'companyName'
      | 'dateRange'
      | 'startDate'
      | 'endDate'
      | 'location'
      | 'employmentType'
      | 'workplaceType'
      | 'summary'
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

  const items: DataFieldCatalogItem[] = scalarFields.map(
    ({ field, label }) => ({
      id: `work.${entry.id}.${field}`,
      kind: 'inline',
      ref: { source: 'workExperience', recordId: entry.id, field },
      shortLabel: label,
      chipLabel: `${prefix} · ${label}`,
      hint: `work.${field}`,
      searchText: `${entry.companyName} ${entry.jobTitle} ${label} ${field}`.toLowerCase(),
    }),
  )

  items.push({
    id: `work.${entry.id}.highlights`,
    kind: 'list',
    ref: { source: 'workExperience', recordId: entry.id, field: 'highlights' },
    shortLabel: `Highlights (${entry.highlights.length})`,
    chipLabel: `${prefix} · Highlights`,
    hint: 'list',
    searchText: `${entry.companyName} ${entry.jobTitle} highlights bullets list`.toLowerCase(),
  })

  for (const metadataKey of Object.keys(entry.metadata)) {
    items.push({
      id: `work.${entry.id}.metadata.${metadataKey}`,
      kind: 'inline',
      ref: {
        source: 'workExperience',
        recordId: entry.id,
        field: 'metadata',
        metadataKey,
      },
      shortLabel: metadataKey,
      chipLabel: `${prefix} · ${metadataKey}`,
      hint: `meta.${metadataKey}`,
      searchText: `${entry.companyName} ${entry.jobTitle} metadata ${metadataKey}`.toLowerCase(),
    })
  }

  return {
    id: `work-group.${entry.id}`,
    label: entry.jobTitle,
    subtitle: entry.companyName,
    items,
  }
}

function buildEducationGroup(entry: ApplicantEducation): DataFieldMenuGroup {
  const prefix = entry.institution
  const scalarFields: {
    field:
      | 'institution'
      | 'program'
      | 'dateRange'
      | 'startDate'
      | 'endDate'
      | 'location'
      | 'achievements'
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

  const items: DataFieldCatalogItem[] = scalarFields.map(
    ({ field, label }) => ({
      id: `edu.${entry.id}.${field}`,
      kind: 'inline',
      ref: { source: 'education', recordId: entry.id, field },
      shortLabel: label,
      chipLabel: `${prefix} · ${label}`,
      hint: `edu.${field}`,
      searchText: `${entry.institution} ${entry.program ?? ''} ${label} ${field}`.toLowerCase(),
    }),
  )

  items.push({
    id: `edu.${entry.id}.highlights`,
    kind: 'list',
    ref: { source: 'education', recordId: entry.id, field: 'highlights' },
    shortLabel: `Highlights (${entry.highlights.length})`,
    chipLabel: `${prefix} · Highlights`,
    hint: 'list',
    searchText: `${entry.institution} ${entry.program ?? ''} highlights bullets list`.toLowerCase(),
  })

  for (const metadataKey of Object.keys(entry.metadata)) {
    items.push({
      id: `edu.${entry.id}.metadata.${metadataKey}`,
      kind: 'inline',
      ref: {
        source: 'education',
        recordId: entry.id,
        field: 'metadata',
        metadataKey,
      },
      shortLabel: metadataKey,
      chipLabel: `${prefix} · ${metadataKey}`,
      hint: `meta.${metadataKey}`,
      searchText: `${entry.institution} metadata ${metadataKey}`.toLowerCase(),
    })
  }

  return {
    id: `edu-group.${entry.id}`,
    label: entry.institution,
    subtitle: entry.program ?? undefined,
    items,
  }
}

function buildCredentialGroup(entry: ApplicantCredential): DataFieldMenuGroup {
  const prefix = entry.name
  const scalarFields: {
    field:
      | 'name'
      | 'issuingOrganization'
      | 'type'
      | 'credentialId'
      | 'credentialUrl'
      | 'issuedAt'
      | 'expiresAt'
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

  const items: DataFieldCatalogItem[] = scalarFields.map(
    ({ field, label }) => ({
      id: `cred.${entry.id}.${field}`,
      kind: 'inline',
      ref: { source: 'credential', recordId: entry.id, field },
      shortLabel: label,
      chipLabel: `${prefix} · ${label}`,
      hint: `cred.${field}`,
      searchText: `${entry.name} ${entry.issuingOrganization} ${label} ${field}`.toLowerCase(),
    }),
  )

  for (const metadataKey of Object.keys(entry.metadata)) {
    items.push({
      id: `cred.${entry.id}.metadata.${metadataKey}`,
      kind: 'inline',
      ref: {
        source: 'credential',
        recordId: entry.id,
        field: 'metadata',
        metadataKey,
      },
      shortLabel: metadataKey,
      chipLabel: `${prefix} · ${metadataKey}`,
      hint: `meta.${metadataKey}`,
      searchText: `${entry.name} metadata ${metadataKey}`.toLowerCase(),
    })
  }

  return {
    id: `cred-group.${entry.id}`,
    label: entry.name,
    subtitle: entry.issuingOrganization,
    items,
  }
}

/**
 * Builds the drill-down `#` typeahead catalog and flat search index
 * from the user's `FullApplicantProfile`.
 */
export function buildDataFieldCatalog(
  profile: FullApplicantProfile,
): DataFieldCatalog {
  const profileItems: DataFieldCatalogItem[] = PROFILE_SCALAR_FIELDS.map(
    ({ field, label }) => ({
      id: `profile.${field}`,
      kind: 'inline',
      ref: { source: 'profile', field },
      shortLabel: label,
      chipLabel: label,
      hint: `#${field}`,
      searchText: `profile ${label} ${field}`.toLowerCase(),
    }),
  )

  const groups: DataFieldMenuGroup[] = []
  const allItems: DataFieldCatalogItem[] = [...profileItems]

  if (profile.links.length > 0) {
    const linkItems: DataFieldCatalogItem[] = profile.links
      .filter((link) => link.label.trim().length > 0)
      .flatMap((link) => [
        {
          id: `link.${link.label}.url`,
          kind: 'inline' as const,
          ref: {
            source: 'profileLink' as const,
            label: link.label,
            prop: 'url' as const,
          },
          shortLabel: `${link.label} (URL)`,
          chipLabel: `${link.label} URL`,
          hint: 'link.url',
          searchText: `link ${link.label} url ${link.url}`.toLowerCase(),
        },
        {
          id: `link.${link.label}.label`,
          kind: 'inline' as const,
          ref: {
            source: 'profileLink' as const,
            label: link.label,
            prop: 'label' as const,
          },
          shortLabel: `${link.label} (Label)`,
          chipLabel: link.label,
          hint: 'link.label',
          searchText: `link ${link.label} label`.toLowerCase(),
        },
      ])

    if (linkItems.length > 0) {
      groups.push({
        id: 'group.links',
        label: 'Links',
        subtitle: `${profile.links.length}`,
        items: linkItems,
      })
      allItems.push(...linkItems)
    }
  }

  if (profile.customFields.length > 0) {
    const customFieldItems: DataFieldCatalogItem[] = profile.customFields
      .filter((field) => field.label.trim().length > 0)
      .map((field) => ({
        id: `customField.${field.label}.value`,
        kind: 'inline',
        ref: {
          source: 'profileCustomField',
          label: field.label,
          prop: 'value',
        },
        shortLabel: field.label,
        chipLabel: field.label,
        hint: 'custom',
        searchText: `custom field ${field.label} ${field.value}`.toLowerCase(),
      }))

    if (customFieldItems.length > 0) {
      groups.push({
        id: 'group.customFields',
        label: 'Custom Fields',
        subtitle: `${customFieldItems.length}`,
        items: customFieldItems,
      })
      allItems.push(...customFieldItems)
    }
  }

  if (profile.workExperiences.length > 0) {
    const subgroups = profile.workExperiences.map(buildWorkExperienceGroup)
    groups.push({
      id: 'group.workExperiences',
      label: 'Work Experience',
      subtitle: `${subgroups.length}`,
      items: [],
      subgroups,
    })
    for (const subgroup of subgroups) {
      allItems.push(...subgroup.items)
    }
  }

  if (profile.educations.length > 0) {
    const subgroups = profile.educations.map(buildEducationGroup)
    groups.push({
      id: 'group.educations',
      label: 'Education',
      subtitle: `${subgroups.length}`,
      items: [],
      subgroups,
    })
    for (const subgroup of subgroups) {
      allItems.push(...subgroup.items)
    }
  }

  if (profile.credentials.length > 0) {
    const subgroups = profile.credentials.map(buildCredentialGroup)
    groups.push({
      id: 'group.credentials',
      label: 'Credentials',
      subtitle: `${subgroups.length}`,
      items: [],
      subgroups,
    })
    for (const subgroup of subgroups) {
      allItems.push(...subgroup.items)
    }
  }

  return { profileItems, groups, allItems }
}

/** Fuzzy-filters the flat data-field catalog by a `#` query string. */
export function filterDataFieldCatalog(
  allItems: readonly DataFieldCatalogItem[],
  queryString: string,
): DataFieldCatalogItem[] {
  const tokens = queryString.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return []
  return allItems.filter((item) =>
    tokens.every((token) => item.searchText.includes(token)),
  )
}
