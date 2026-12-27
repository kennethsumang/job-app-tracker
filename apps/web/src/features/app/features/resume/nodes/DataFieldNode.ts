import {
  $applyNodeReplacement,
  type EditorConfig,
  type LexicalNode,
  type NodeKey,
  type SerializedTextNode,
  type Spread,
  TextNode,
} from 'lexical'
import styles from './DataFieldNode.module.css'

/** Scalar fields supported from the immediate applicant profile (excluding timestamps & JSONB/array fields). */
export type ApplicantProfileFieldKey =
  | 'fullName'
  | 'headline'
  | 'summary'
  | 'email'
  | 'phone'
  | 'location'

/** Metadata for a selectable applicant profile data field. */
export interface DataFieldOptionDefinition {
  fieldKey: ApplicantProfileFieldKey
  label: string
}

/** Immediate scalar applicant profile fields available via `#` suggestions. */
export const APPLICANT_PROFILE_DATA_FIELDS: readonly DataFieldOptionDefinition[] =
  [
    { fieldKey: 'fullName', label: 'Full Name' },
    { fieldKey: 'headline', label: 'Headline' },
    { fieldKey: 'summary', label: 'Summary' },
    { fieldKey: 'email', label: 'Email' },
    { fieldKey: 'phone', label: 'Phone' },
    { fieldKey: 'location', label: 'Location' },
  ]

/** Serialized JSON representation of {@link DataFieldNode}. */
export type SerializedDataFieldNode = Spread<
  {
    fieldKey: ApplicantProfileFieldKey
    label: string
  },
  SerializedTextNode
>

/**
 * Inline Lexical token node that represents a dynamic applicant profile data field
 * and renders its human-readable label with chip/pill styling.
 */
export class DataFieldNode extends TextNode {
  __fieldKey: ApplicantProfileFieldKey
  __label: string

  static getType(): string {
    return 'data-field'
  }

  static clone(node: DataFieldNode): DataFieldNode {
    return new DataFieldNode(node.__fieldKey, node.__label, node.__key)
  }

  static importJSON(serializedNode: SerializedDataFieldNode): DataFieldNode {
    return $createDataFieldNode(
      serializedNode.fieldKey,
      serializedNode.label,
    ).updateFromJSON(serializedNode)
  }

  constructor(
    fieldKey: ApplicantProfileFieldKey,
    label: string,
    key?: NodeKey,
  ) {
    super(label, key)
    this.__fieldKey = fieldKey
    this.__label = label
  }

  getFieldKey(): ApplicantProfileFieldKey {
    return this.__fieldKey
  }

  getLabel(): string {
    return this.__label
  }

  exportJSON(): SerializedDataFieldNode {
    return {
      ...super.exportJSON(),
      fieldKey: this.__fieldKey,
      label: this.__label,
    }
  }

  createDOM(config: EditorConfig): HTMLElement {
    const dom = super.createDOM(config)
    dom.classList.add(styles.dataField)
    dom.dataset.lexicalDataField = this.__fieldKey
    return dom
  }

  updateDOM(
    prevNode: this,
    dom: HTMLElement,
    config: EditorConfig,
  ): boolean {
    const updated = super.updateDOM(prevNode, dom, config)
    if (prevNode.__fieldKey !== this.__fieldKey) {
      dom.dataset.lexicalDataField = this.__fieldKey
    }
    return updated
  }

  isTextEntity(): true {
    return true
  }

  canInsertTextBefore(): boolean {
    return false
  }

  canInsertTextAfter(): boolean {
    return false
  }
}

/** Creates an atomic {@link DataFieldNode} displaying the field label. */
export function $createDataFieldNode(
  fieldKey: ApplicantProfileFieldKey,
  label: string,
): DataFieldNode {
  const node = new DataFieldNode(fieldKey, label)
  node.setMode('token').toggleDirectionless()
  return $applyNodeReplacement(node)
}

/** Type guard checking whether a Lexical node is a {@link DataFieldNode}. */
export function $isDataFieldNode(
  node: LexicalNode | null | undefined,
): node is DataFieldNode {
  return node instanceof DataFieldNode
}
