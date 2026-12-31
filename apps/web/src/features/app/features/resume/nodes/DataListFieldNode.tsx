import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import {
  $applyNodeReplacement,
  DecoratorNode,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
  type Spread,
} from 'lexical'
import type { JSX } from 'react'
import type { ListDataFieldRef } from '../types/data-fields'
import styles from './DataFieldNode.module.css'

/** Serialized JSON representation of {@link DataListFieldNode}. */
export type SerializedDataListFieldNode = Spread<
  {
    fieldRef: ListDataFieldRef
    label: string
  },
  SerializedLexicalNode
>

/**
 * Block-level Lexical decorator node representing an array data field
 * (such as work experience or education `highlights`) that expands into a
 * bulleted list during preview and PDF generation.
 */
export class DataListFieldNode extends DecoratorNode<JSX.Element> {
  __fieldRef: ListDataFieldRef
  __label: string

  static getType(): string {
    return 'data-list-field'
  }

  static clone(node: DataListFieldNode): DataListFieldNode {
    return new DataListFieldNode(node.__fieldRef, node.__label, node.__key)
  }

  static importJSON(
    serializedNode: SerializedDataListFieldNode,
  ): DataListFieldNode {
    return $createDataListFieldNode(
      serializedNode.fieldRef,
      serializedNode.label,
    )
  }

  constructor(fieldRef: ListDataFieldRef, label: string, key?: NodeKey) {
    super(key)
    this.__fieldRef = fieldRef
    this.__label = label
  }

  getFieldRef(): ListDataFieldRef {
    return this.__fieldRef
  }

  getLabel(): string {
    return this.__label
  }

  exportJSON(): SerializedDataListFieldNode {
    return {
      ...super.exportJSON(),
      fieldRef: this.__fieldRef,
      label: this.__label,
      type: 'data-list-field',
      version: 1,
    }
  }

  createDOM(): HTMLElement {
    const dom = document.createElement('div')
    dom.dataset.lexicalDataListField = `${this.__fieldRef.source}.${this.__fieldRef.recordId}.${this.__fieldRef.field}`
    return dom
  }

  updateDOM(): boolean {
    return false
  }

  isInline(): boolean {
    return false
  }

  decorate(): JSX.Element {
    return (
      <span className={styles.dataListField}>
        <FormatListBulletedIcon sx={{ fontSize: 16 }} />
        <span>{this.__label}</span>
      </span>
    )
  }
}

/** Creates a block-level {@link DataListFieldNode} displaying its label. */
export function $createDataListFieldNode(
  fieldRef: ListDataFieldRef,
  label: string,
): DataListFieldNode {
  return $applyNodeReplacement(new DataListFieldNode(fieldRef, label))
}

/** Type guard checking whether a Lexical node is a {@link DataListFieldNode}. */
export function $isDataListFieldNode(
  node: LexicalNode | null | undefined,
): node is DataListFieldNode {
  return node instanceof DataListFieldNode
}
