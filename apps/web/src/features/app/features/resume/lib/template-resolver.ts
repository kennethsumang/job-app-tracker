import type {
  SerializedEditorState,
  SerializedLexicalNode,
  SerializedTextNode,
} from 'lexical'
import type { FullApplicantProfile } from '@/features/app/features/applicant-profile'
import type { SerializedDataFieldNode } from '../nodes/DataFieldNode'
import type { SerializedDataListFieldNode } from '../nodes/DataListFieldNode'
import type { InlineDataFieldRef } from '../types/data-fields'
import {
  createProfileRecordLookup,
  type ProfileRecordLookup,
  resolveDataFieldLabel,
} from './data-field-labels'
import {
  resolveInlineFieldValue,
  resolveListFieldValues,
} from './data-field-values'

type SerializedElementLikeNode = SerializedLexicalNode & {
  children?: SerializedLexicalNode[]
}

const MULTI_PARAGRAPH_BREAK = /\r?\n\s*\r?\n/

function isSerializedDataFieldNode(
  node: SerializedLexicalNode,
): node is SerializedDataFieldNode {
  return (
    node.type === 'data-field' &&
    (('fieldRef' in node && typeof node.fieldRef === 'object') ||
      ('fieldKey' in node && typeof node.fieldKey === 'string'))
  )
}

function isSerializedDataListFieldNode(
  node: SerializedLexicalNode,
): node is SerializedDataListFieldNode {
  return (
    node.type === 'data-list-field' &&
    'fieldRef' in node &&
    typeof node.fieldRef === 'object'
  )
}

function createTextNodeFromField(
  node: SerializedDataFieldNode,
  text: string,
): SerializedTextNode {
  return {
    detail: node.detail,
    format: node.format,
    mode: 'normal',
    style: node.style,
    text,
    type: 'text',
    version: 1,
  }
}

function createBulletListNode(items: string[]): SerializedLexicalNode {
  return {
    type: 'list',
    listType: 'bullet',
    tag: 'ul',
    start: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
    children: items.map((text, index) => ({
      type: 'listitem',
      value: index + 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
      children: [
        {
          detail: 0,
          format: 0,
          mode: 'normal',
          style: '',
          text,
          type: 'text',
          version: 1,
        } satisfies SerializedTextNode,
      ],
    })),
  } as SerializedLexicalNode
}

function resolveFieldRef(node: SerializedDataFieldNode): InlineDataFieldRef {
  return (
    node.fieldRef ?? {
      source: 'profile',
      field: node.fieldKey ?? 'fullName',
    }
  )
}

/**
 * Resolves a paragraph node, splitting any multi-paragraph data field values
 * (`\n\n`) into separate sibling paragraph nodes so they render with normal
 * paragraph spacing rather than full blank lines.
 */
function resolveParagraphNode(
  paragraph: SerializedElementLikeNode,
  profile: FullApplicantProfile,
): SerializedLexicalNode[] {
  const children = paragraph.children ?? []
  const paragraphGroups: SerializedLexicalNode[][] = [[]]

  for (const child of children) {
    if (isSerializedDataFieldNode(child)) {
      const resolvedValue = resolveInlineFieldValue(
        resolveFieldRef(child),
        child.label,
        profile,
      )
      const segments = resolvedValue.split(MULTI_PARAGRAPH_BREAK)
      segments.forEach((segment, index) => {
        if (index > 0) {
          paragraphGroups.push([])
        }
        const currentGroup = paragraphGroups[paragraphGroups.length - 1]
        currentGroup.push(createTextNodeFromField(child, segment))
      })
      continue
    }

    const currentGroup = paragraphGroups[paragraphGroups.length - 1]
    currentGroup.push(...resolveNode(child, profile))
  }

  return paragraphGroups.map(
    (groupChildren) =>
      ({
        ...paragraph,
        children: groupChildren,
      }) as SerializedLexicalNode,
  )
}

function resolveNode(
  node: SerializedLexicalNode,
  profile: FullApplicantProfile,
): SerializedLexicalNode[] {
  if (isSerializedDataFieldNode(node)) {
    const resolvedText = resolveInlineFieldValue(
      resolveFieldRef(node),
      node.label,
      profile,
    )
    return [createTextNodeFromField(node, resolvedText)]
  }

  if (isSerializedDataListFieldNode(node)) {
    const items = resolveListFieldValues(node.fieldRef, profile)
    return [
      createBulletListNode(items.length > 0 ? items : [`[${node.label}]`]),
    ]
  }

  const elementNode = node as SerializedElementLikeNode
  if (node.type === 'paragraph' && Array.isArray(elementNode.children)) {
    return resolveParagraphNode(elementNode, profile)
  }

  if (Array.isArray(elementNode.children)) {
    return [
      {
        ...elementNode,
        children: elementNode.children.flatMap((child) =>
          resolveNode(child, profile),
        ),
      } as SerializedLexicalNode,
    ]
  }

  return [node]
}

function redactIfPresent(
  value: string | null,
  placeholder: string,
): string | null {
  return value && value.trim().length > 0 ? placeholder : value
}

/**
 * Returns a copy of `FullApplicantProfile` with structured PII fields
 * (full name, email, phone, location, profile link URLs, credential IDs/URLs)
 * replaced by neutral placeholders so personal data is not sent to the AI
 * rating provider while preserving resume structure and content.
 */
export function redactApplicantProfileForRating(
  profile: FullApplicantProfile,
): FullApplicantProfile {
  return {
    ...profile,
    fullName: redactIfPresent(profile.fullName, '[REDACTED_NAME]'),
    email: redactIfPresent(profile.email, '[REDACTED_EMAIL]'),
    phone: redactIfPresent(profile.phone, '[REDACTED_PHONE]'),
    location: redactIfPresent(profile.location, '[REDACTED_LOCATION]'),
    links: profile.links.map((link) => ({
      ...link,
      url: link.url.trim().length > 0 ? '[REDACTED_URL]' : link.url,
    })),
    credentials: profile.credentials.map((credential) => ({
      ...credential,
      credentialId: redactIfPresent(credential.credentialId, '[REDACTED_ID]'),
      credentialUrl: redactIfPresent(
        credential.credentialUrl,
        '[REDACTED_URL]',
      ),
    })),
  }
}

/**
 * Produces a new serialized Lexical editor state with every `data-field` node
 * substituted with its resolved text (splitting multi-paragraph values into
 * sibling paragraphs) and every `data-list-field` node expanded into a
 * bulleted Lexical list.
 */
export function resolveResumeTemplate(
  editorStateJson: SerializedEditorState,
  profile: FullApplicantProfile,
): SerializedEditorState {
  const [resolvedRoot] = resolveNode(editorStateJson.root, profile)
  return {
    ...editorStateJson,
    root: resolvedRoot as SerializedEditorState['root'],
  }
}

const BLOCK_TEXT_NODES = new Set([
  'paragraph',
  'heading',
  'listitem',
  'quote',
  'code',
  'tablecell',
  'tablerow',
])

function collectPlainText(node: unknown, chunks: string[]): void {
  if (typeof node !== 'object' || node === null) return

  const record = node as Record<string, unknown>
  const type = typeof record.type === 'string' ? record.type : ''

  if (type === 'linebreak') {
    chunks.push('\n')
    return
  }

  if (type === 'listitem') {
    chunks.push('- ')
  }

  if (typeof record.text === 'string') {
    chunks.push(record.text)
  }

  if (Array.isArray(record.children)) {
    for (const child of record.children) {
      collectPlainText(child, chunks)
    }
  }

  if (BLOCK_TEXT_NODES.has(type)) {
    chunks.push('\n')
  }
}

/**
 * Extracts readable plain text from a resolved Lexical editor state
 * (preserving line breaks and bullet list items).
 */
export function extractPlainTextFromLexical(
  editorStateJson: SerializedEditorState,
): string {
  const chunks: string[] = []
  collectPlainText(editorStateJson.root, chunks)

  return chunks
    .join('')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function refreshNodeLabels(
  node: SerializedLexicalNode,
  profile: FullApplicantProfile,
  lookup: ProfileRecordLookup,
): SerializedLexicalNode {
  if (isSerializedDataFieldNode(node)) {
    const nextLabel = resolveDataFieldLabel(
      resolveFieldRef(node),
      profile,
      lookup,
    )
    if (nextLabel && (node.label !== nextLabel || node.text !== nextLabel)) {
      const updated: SerializedDataFieldNode = {
        ...node,
        label: nextLabel,
        text: nextLabel,
      }
      return updated
    }
    return node
  }

  if (isSerializedDataListFieldNode(node)) {
    const nextLabel = resolveDataFieldLabel(node.fieldRef, profile, lookup)
    if (nextLabel && node.label !== nextLabel) {
      const updated: SerializedDataListFieldNode = {
        ...node,
        label: nextLabel,
      }
      return updated
    }
    return node
  }

  const elementNode = node as SerializedElementLikeNode
  if (Array.isArray(elementNode.children)) {
    let changed = false
    const nextChildren = elementNode.children.map((child) => {
      const nextChild = refreshNodeLabels(child, profile, lookup)
      if (nextChild !== child) {
        changed = true
      }
      return nextChild
    })

    if (changed) {
      return {
        ...elementNode,
        children: nextChildren,
      } as SerializedLexicalNode
    }
  }

  return node
}

/**
 * Rechecks all `data-field` and `data-list-field` chip labels in a serialized
 * Lexical template against the latest `FullApplicantProfile`, updating stale
 * labels (e.g. after editing a Work Experience, Education, or Credential).
 *
 * Nodes referencing deleted/missing records keep their existing saved labels.
 */
export function refreshTemplateDataFieldLabels(
  editorStateJson: SerializedEditorState,
  profile: FullApplicantProfile,
): SerializedEditorState {
  const lookup = createProfileRecordLookup(profile)
  const nextRoot = refreshNodeLabels(editorStateJson.root, profile, lookup)
  if (nextRoot === editorStateJson.root) {
    return editorStateJson
  }
  return {
    ...editorStateJson,
    root: nextRoot as SerializedEditorState['root'],
  }
}
