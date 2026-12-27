import {
  $applyNodeReplacement,
  type EditorConfig,
  type LexicalNode,
  type NodeKey,
  type SerializedTextNode,
  type Spread,
  TextNode,
} from 'lexical'
import type {
  InlineDataFieldRef,
  ProfileScalarField,
} from '../types/data-fields'
import styles from './DataFieldNode.module.css'

/** Serialized JSON representation of {@link DataFieldNode}. */
export type SerializedDataFieldNode = Spread<
  {
    fieldRef: InlineDataFieldRef
    label: string
    /** Legacy POC field key supported on import for backwards compatibility. */
    fieldKey?: ProfileScalarField
  },
  SerializedTextNode
>

function serializeRefKey(ref: InlineDataFieldRef): string {
  switch (ref.source) {
    case 'profile':
      return `profile.${ref.field}`
    case 'profileLink':
      return `profileLink.${ref.label}.${ref.prop}`
    case 'profileCustomField':
      return `profileCustomField.${ref.label}.${ref.prop}`
    case 'workExperience':
      return `workExperience.${ref.recordId}.${ref.field}${ref.metadataKey ? `.${ref.metadataKey}` : ''}`
    case 'education':
      return `education.${ref.recordId}.${ref.field}${ref.metadataKey ? `.${ref.metadataKey}` : ''}`
    case 'credential':
      return `credential.${ref.recordId}.${ref.field}${ref.metadataKey ? `.${ref.metadataKey}` : ''}`
  }
}

/**
 * Inline Lexical token node that represents a dynamic applicant profile data field
 * and renders its human-readable label with chip/pill styling.
 */
export class DataFieldNode extends TextNode {
  __fieldRef: InlineDataFieldRef
  __label: string

  static getType(): string {
    return 'data-field'
  }

  static clone(node: DataFieldNode): DataFieldNode {
    return new DataFieldNode(node.__fieldRef, node.__label, node.__key)
  }

  static importJSON(serializedNode: SerializedDataFieldNode): DataFieldNode {
    const fieldRef: InlineDataFieldRef = serializedNode.fieldRef ?? {
      source: 'profile',
      field: serializedNode.fieldKey ?? 'fullName',
    }
    return $createDataFieldNode(fieldRef, serializedNode.label).updateFromJSON(
      serializedNode,
    )
  }

  constructor(fieldRef: InlineDataFieldRef, label: string, key?: NodeKey) {
    super(label, key)
    this.__fieldRef = fieldRef
    this.__label = label
  }

  getFieldRef(): InlineDataFieldRef {
    return this.__fieldRef
  }

  getLabel(): string {
    return this.__label
  }

  exportJSON(): SerializedDataFieldNode {
    return {
      ...super.exportJSON(),
      fieldRef: this.__fieldRef,
      label: this.__label,
    }
  }

  createDOM(config: EditorConfig): HTMLElement {
    const dom = super.createDOM(config)
    dom.classList.add(styles.dataField)
    dom.dataset.lexicalDataField = serializeRefKey(this.__fieldRef)
    return dom
  }

  updateDOM(prevNode: this, dom: HTMLElement, config: EditorConfig): boolean {
    const updated = super.updateDOM(prevNode, dom, config)
    const nextKey = serializeRefKey(this.__fieldRef)
    if (dom.dataset.lexicalDataField !== nextKey) {
      dom.dataset.lexicalDataField = nextKey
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
  fieldRef: InlineDataFieldRef,
  label: string,
): DataFieldNode {
  const node = new DataFieldNode(fieldRef, label)
  node.setMode('token').toggleDirectionless()
  return $applyNodeReplacement(node)
}

/** Type guard checking whether a Lexical node is a {@link DataFieldNode}. */
export function $isDataFieldNode(
  node: LexicalNode | null | undefined,
): node is DataFieldNode {
  return node instanceof DataFieldNode
}
