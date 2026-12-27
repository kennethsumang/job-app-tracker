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
import {
  APPLICANT_PROFILE_DATA_FIELDS,
  type DataFieldOptionDefinition,
} from '../nodes/DataFieldNode'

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

/** Filters available applicant profile data fields by a `#` typeahead query. */
export function filterDataFieldOptions(
  queryString: string | null,
): DataFieldOptionDefinition[] {
  const normalized = queryString?.trim().toLowerCase() ?? ''
  if (!normalized) {
    return [...APPLICANT_PROFILE_DATA_FIELDS]
  }
  return APPLICANT_PROFILE_DATA_FIELDS.filter(
    (field) =>
      field.label.toLowerCase().includes(normalized) ||
      field.fieldKey.toLowerCase().includes(normalized),
  )
}
