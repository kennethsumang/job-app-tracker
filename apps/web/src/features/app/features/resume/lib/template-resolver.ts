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

function resolveNode(
  node: SerializedLexicalNode,
  profile: FullApplicantProfile,
): SerializedLexicalNode {
  if (isSerializedDataFieldNode(node)) {
    const fieldRef: InlineDataFieldRef = node.fieldRef ?? {
      source: 'profile',
      field: node.fieldKey ?? 'fullName',
    }
    const resolvedTextNode: SerializedTextNode = {
      detail: node.detail,
      format: node.format,
      mode: 'normal',
      style: node.style,
      text: resolveInlineFieldValue(fieldRef, node.label, profile),
      type: 'text',
      version: 1,
    }
    return resolvedTextNode
  }

  if (isSerializedDataListFieldNode(node)) {
    const items = resolveListFieldValues(node.fieldRef, profile)
    return createBulletListNode(items.length > 0 ? items : [`[${node.label}]`])
  }

  const elementNode = node as SerializedElementLikeNode
  if (Array.isArray(elementNode.children)) {
    return {
      ...elementNode,
      children: elementNode.children.map((child) =>
        resolveNode(child, profile),
      ),
    } as SerializedLexicalNode
  }

  return node
}

/**
 * Produces a new serialized Lexical editor state with every `data-field` node
 * substituted with its resolved text and every `data-list-field` node expanded
 * into a bulleted Lexical list.
 */
export function resolveResumeTemplate(
  editorStateJson: SerializedEditorState,
  profile: FullApplicantProfile,
): SerializedEditorState {
  return {
    ...editorStateJson,
    root: resolveNode(
      editorStateJson.root,
      profile,
    ) as SerializedEditorState['root'],
  }
}
