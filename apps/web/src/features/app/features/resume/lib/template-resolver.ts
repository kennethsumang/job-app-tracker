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
    return [createBulletListNode(items.length > 0 ? items : [`[${node.label}]`])]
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
