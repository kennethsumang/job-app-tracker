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
  $isTextNode,
  type ElementFormatType,
  type LexicalNode,
  type RangeSelection,
} from 'lexical'
import type {
  ApplicantCredential,
  ApplicantEducation,
  ApplicantSkill,
  ApplicantWorkExperience,
  FullApplicantProfile,
} from '@/features/app/features/applicant-profile'
import type { DataFieldCatalogItem } from '../types/data-fields'
import {
  CREDENTIAL_SCALAR_FIELDS,
  EDUCATION_SCALAR_FIELDS,
  PROFILE_SCALAR_FIELDS,
  WORK_EXPERIENCE_SCALAR_FIELDS,
} from './data-field-labels'

export type TextBlockType = 'paragraph' | HeadingTagType
export type BlockType = TextBlockType | 'bullet' | 'number' | 'mixed'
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

export const BLOCK_DEFAULT_FONT_SIZE: Record<
  Exclude<BlockType, 'mixed'>,
  string
> = {
  paragraph: '11pt',
  bullet: '11pt',
  number: '11pt',
  h1: '21pt',
  h2: '17pt',
  h3: '14pt',
  h4: '12.5pt',
  h5: '11.5pt',
  h6: '10.5pt',
}

export const FONT_SIZE_OPTIONS: readonly string[] = [
  '8pt',
  '9pt',
  '10pt',
  '10.5pt',
  '11pt',
  '11.5pt',
  '12pt',
  '12.5pt',
  '14pt',
  '16pt',
  '17pt',
  '18pt',
  '20pt',
  '21pt',
  '24pt',
  '28pt',
  '32pt',
]

export interface EditorSelectionFormatState {
  isBold: boolean
  isItalic: boolean
  isUnderline: boolean
  isStrikethrough: boolean
  blockType: BlockType
  fontSize: string
  alignment: Alignment | null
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

function resolveFormatElement(
  node: LexicalNode,
  offset: number,
): LexicalNode | null {
  if (node.getKey() === 'root' && $isElementNode(node)) {
    return node.getChildAtIndex(offset) ?? node.getLastChild()
  }
  if ($isElementNode(node)) {
    return node
  }
  const parent = node.getParent()
  if (parent && parent.getKey() !== 'root') {
    return parent
  }
  return node.getTopLevelElement()
}

function getElementBlockType(
  node: LexicalNode,
  offset: number,
): Exclude<BlockType, 'mixed'> {
  let current: LexicalNode | null = resolveFormatElement(node, offset)
  while (current && current.getKey() !== 'root') {
    if ($isListNode(current)) {
      return current.getListType() === 'number' ? 'number' : 'bullet'
    }
    if ($isHeadingNode(current)) {
      return current.getTag()
    }
    current = current.getParent()
  }
  return 'paragraph'
}

function normalizeFontSizeToPt(rawSize: string): string {
  const trimmed = rawSize.trim()
  if (!trimmed) return ''
  const pxMatch = /^([\d.]+)px$/i.exec(trimmed)
  if (pxMatch) {
    const pt = Number.parseFloat(pxMatch[1]) * 0.75
    if (Number.isFinite(pt) && pt > 0) {
      return `${Number(pt.toFixed(1))}pt`
    }
  }
  return trimmed
}

function resolveSelectionBlockType(selection: RangeSelection): BlockType {
  const anchorType = getElementBlockType(
    selection.anchor.getNode(),
    selection.anchor.offset,
  )
  const focusType = getElementBlockType(
    selection.focus.getNode(),
    selection.focus.offset,
  )
  return anchorType === focusType ? anchorType : 'mixed'
}

function resolveSelectionAlignment(
  selection: RangeSelection,
): Alignment | null {
  const anchorEl = resolveFormatElement(
    selection.anchor.getNode(),
    selection.anchor.offset,
  )
  const focusEl = resolveFormatElement(
    selection.focus.getNode(),
    selection.focus.offset,
  )

  const anchorAlign = $isElementNode(anchorEl)
    ? normalizeAlignment(anchorEl.getFormatType())
    : 'left'

  if (anchorEl === focusEl) {
    return anchorAlign
  }

  const focusAlign = $isElementNode(focusEl)
    ? normalizeAlignment(focusEl.getFormatType())
    : 'left'

  return anchorAlign === focusAlign ? anchorAlign : null
}

function resolveSelectionFontSize(
  selection: RangeSelection,
  blockType: BlockType,
): string {
  const explicitSize = $getSelectionStyleValueForProperty(
    selection,
    'font-size',
    '',
  )
  if (explicitSize) {
    return normalizeFontSizeToPt(explicitSize)
  }

  if (blockType === 'mixed') {
    return ''
  }

  // If the selection spans multiple text nodes with differing inline sizes,
  // treat the selection as mixed rather than falling back to the block default.
  const textNodes = selection.getNodes().filter($isTextNode)
  const explicitSizes = new Set(
    textNodes.map((node) => {
      const match = /font-size:\s*([^;]+)/i.exec(node.getStyle())
      return match ? normalizeFontSizeToPt(match[1]) : ''
    }),
  )
  if (explicitSizes.size > 1) {
    return ''
  }

  return BLOCK_DEFAULT_FONT_SIZE[blockType]
}

/**
 * Reads formatting state (marks, block type, font size, alignment) from the
 * active Lexical range selection. Must be called inside `editor.read` / `editorState.read`.
 */
export function readSelectionFormatState(): EditorSelectionFormatState | null {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) return null

  const blockType = resolveSelectionBlockType(selection)
  const alignment = resolveSelectionAlignment(selection)
  const fontSize = resolveSelectionFontSize(selection, blockType)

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
 * Applies a paragraph or heading block type to the current Lexical selection
 * and clears any inline font-size override so the block's native size takes effect.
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

  $patchStyleText(selection, { 'font-size': null })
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

  const items: DataFieldCatalogItem[] = WORK_EXPERIENCE_SCALAR_FIELDS.map(
    ({ field, label }) => ({
      id: `work.${entry.id}.${field}`,
      kind: 'inline',
      ref: { source: 'workExperience', recordId: entry.id, field },
      shortLabel: label,
      chipLabel: `${prefix} · ${label}`,
      hint: `work.${field}`,
      searchText:
        `${entry.companyName} ${entry.jobTitle} ${label} ${field}`.toLowerCase(),
    }),
  )

  items.push({
    id: `work.${entry.id}.highlights`,
    kind: 'list',
    ref: { source: 'workExperience', recordId: entry.id, field: 'highlights' },
    shortLabel: `Highlights (${entry.highlights.length})`,
    chipLabel: `${prefix} · Highlights`,
    hint: 'list',
    searchText:
      `${entry.companyName} ${entry.jobTitle} highlights bullets list`.toLowerCase(),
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
      searchText:
        `${entry.companyName} ${entry.jobTitle} metadata ${metadataKey}`.toLowerCase(),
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

  const items: DataFieldCatalogItem[] = EDUCATION_SCALAR_FIELDS.map(
    ({ field, label }) => ({
      id: `edu.${entry.id}.${field}`,
      kind: 'inline',
      ref: { source: 'education', recordId: entry.id, field },
      shortLabel: label,
      chipLabel: `${prefix} · ${label}`,
      hint: `edu.${field}`,
      searchText:
        `${entry.institution} ${entry.program ?? ''} ${label} ${field}`.toLowerCase(),
    }),
  )

  items.push({
    id: `edu.${entry.id}.highlights`,
    kind: 'list',
    ref: { source: 'education', recordId: entry.id, field: 'highlights' },
    shortLabel: `Highlights (${entry.highlights.length})`,
    chipLabel: `${prefix} · Highlights`,
    hint: 'list',
    searchText:
      `${entry.institution} ${entry.program ?? ''} highlights bullets list`.toLowerCase(),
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

  const items: DataFieldCatalogItem[] = CREDENTIAL_SCALAR_FIELDS.map(
    ({ field, label }) => ({
      id: `cred.${entry.id}.${field}`,
      kind: 'inline',
      ref: { source: 'credential', recordId: entry.id, field },
      shortLabel: label,
      chipLabel: `${prefix} · ${label}`,
      hint: `cred.${field}`,
      searchText:
        `${entry.name} ${entry.issuingOrganization} ${label} ${field}`.toLowerCase(),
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

function buildSkillsGroup(skills: readonly ApplicantSkill[]): DataFieldMenuGroup {
  const items: DataFieldCatalogItem[] = [
    {
      id: 'skills.all.inline',
      kind: 'inline',
      ref: { source: 'skills', scope: 'all' },
      shortLabel: `All Skills (${skills.length})`,
      chipLabel: 'All Skills',
      hint: 'skills.all',
      searchText: 'skills all comma inline'.toLowerCase(),
    },
    {
      id: 'skills.byCategory.list',
      kind: 'list',
      ref: { source: 'skills', field: 'byCategory' },
      shortLabel: 'Skills by Category',
      chipLabel: 'Skills · By Category',
      hint: 'list',
      searchText: 'skills category grouped bullets list'.toLowerCase(),
    },
    {
      id: 'skills.all.list',
      kind: 'list',
      ref: { source: 'skills', field: 'all' },
      shortLabel: `All Skills (${skills.length})`,
      chipLabel: 'Skills · All',
      hint: 'list',
      searchText: 'skills all bullets list'.toLowerCase(),
    },
  ]

  const categoryCounts = new Map<string, { label: string; count: number }>()
  let uncategorizedCount = 0

  for (const skill of skills) {
    const trimmed = skill.category?.trim() ?? ''
    if (!trimmed) {
      uncategorizedCount += 1
      continue
    }
    const key = trimmed.toLowerCase()
    const existing = categoryCounts.get(key)
    if (existing) {
      existing.count += 1
    } else {
      categoryCounts.set(key, { label: trimmed, count: 1 })
    }
  }

  for (const { label, count } of categoryCounts.values()) {
    items.push({
      id: `skills.category.${label.toLowerCase()}`,
      kind: 'inline',
      ref: { source: 'skills', scope: 'category', category: label },
      shortLabel: `${label} (${count})`,
      chipLabel: `Skills · ${label}`,
      hint: 'skills.cat',
      searchText: `skills category ${label}`.toLowerCase(),
    })
  }

  if (uncategorizedCount > 0) {
    items.push({
      id: 'skills.category.uncategorized',
      kind: 'inline',
      ref: { source: 'skills', scope: 'category', category: null },
      shortLabel: `Uncategorized (${uncategorizedCount})`,
      chipLabel: 'Skills · Uncategorized',
      hint: 'skills.cat',
      searchText: 'skills category uncategorized other'.toLowerCase(),
    })
  }

  return {
    id: 'group.skills',
    label: 'Skills',
    subtitle: `${skills.length}`,
    items,
  }
}

function appendSubgroupCollection(
  groups: DataFieldMenuGroup[],
  allItems: DataFieldCatalogItem[],
  id: string,
  label: string,
  subgroups: DataFieldMenuGroup[],
): void {
  if (subgroups.length === 0) return
  groups.push({
    id,
    label,
    subtitle: `${subgroups.length}`,
    items: [],
    subgroups,
  })
  for (const subgroup of subgroups) {
    allItems.push(...subgroup.items)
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

  appendSubgroupCollection(
    groups,
    allItems,
    'group.workExperiences',
    'Work Experience',
    profile.workExperiences.map(buildWorkExperienceGroup),
  )

  appendSubgroupCollection(
    groups,
    allItems,
    'group.educations',
    'Education',
    profile.educations.map(buildEducationGroup),
  )

  appendSubgroupCollection(
    groups,
    allItems,
    'group.credentials',
    'Credentials',
    profile.credentials.map(buildCredentialGroup),
  )

  if (profile.skills.length > 0) {
    const skillsGroup = buildSkillsGroup(profile.skills)
    groups.push(skillsGroup)
    allItems.push(...skillsGroup.items)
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
