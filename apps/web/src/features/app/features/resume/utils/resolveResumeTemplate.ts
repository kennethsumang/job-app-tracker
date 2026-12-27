import type {
  SerializedEditorState,
  SerializedLexicalNode,
  SerializedTextNode,
} from 'lexical'
import type { ApplicantProfile } from '@/features/app/features/applicant-profile'
import type {
  ApplicantProfileFieldKey,
  SerializedDataFieldNode,
} from '../nodes/DataFieldNode'

type SerializedElementLikeNode = SerializedLexicalNode & {
  children?: SerializedLexicalNode[]
}

const SUPPORTED_FIELD_KEYS: ReadonlySet<string> = new Set<
  ApplicantProfileFieldKey
>(['fullName', 'headline', 'summary', 'email', 'phone', 'location'])

function isSerializedDataFieldNode(
  node: SerializedLexicalNode,
): node is SerializedDataFieldNode {
  return (
    node.type === 'data-field' &&
    'fieldKey' in node &&
    typeof node.fieldKey === 'string' &&
    SUPPORTED_FIELD_KEYS.has(node.fieldKey)
  )
}

function resolveFieldValue(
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

function resolveNode(
  node: SerializedLexicalNode,
  profile: ApplicantProfile,
): SerializedLexicalNode {
  if (isSerializedDataFieldNode(node)) {
    const resolvedTextNode: SerializedTextNode = {
      detail: node.detail,
      format: node.format,
      mode: 'normal',
      style: node.style,
      text: resolveFieldValue(node.fieldKey, node.label, profile),
      type: 'text',
      version: 1,
    }
    return resolvedTextNode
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
 * substituted with the corresponding value from the applicant profile.
 */
export function resolveResumeTemplate(
  editorStateJson: SerializedEditorState,
  profile: ApplicantProfile,
): SerializedEditorState {
  return {
    ...editorStateJson,
    root: resolveNode(
      editorStateJson.root,
      profile,
    ) as SerializedEditorState['root'],
  }
}
