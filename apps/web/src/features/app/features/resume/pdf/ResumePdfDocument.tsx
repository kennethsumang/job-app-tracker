import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import type {
  SerializedEditorState,
  SerializedLexicalNode,
  SerializedTextNode,
} from 'lexical'
import type { ReactNode } from 'react'
import {
  RESUME_PAGE_MARGIN_PT,
  type ResumePageSize,
} from '../constants/pageSizes'
import {
  LEXICAL_FORMAT_BOLD,
  LEXICAL_FORMAT_ITALIC,
  LEXICAL_FORMAT_STRIKETHROUGH,
  LEXICAL_FORMAT_UNDERLINE,
  resolveFontFamily,
  resolveFontSizePt,
  resolveTextAlign,
  resolveTextDecoration,
} from '../lib/pdf-styles'

type PdfStyle = Parameters<typeof StyleSheet.create>[0][string]

type SerializedElementNode = SerializedLexicalNode & {
  children?: SerializedLexicalNode[]
  format?: string | number
  tag?: string
  listType?: 'bullet' | 'number' | 'check'
  start?: number
  value?: number
}

const styles = StyleSheet.create({
  page: {
    paddingTop: RESUME_PAGE_MARGIN_PT,
    paddingBottom: RESUME_PAGE_MARGIN_PT,
    paddingHorizontal: RESUME_PAGE_MARGIN_PT,
    fontFamily: 'Helvetica',
    fontSize: 11,
    lineHeight: 1.5,
    color: '#111827',
  },
  paragraph: {
    marginBottom: 6,
  },
  h1: {
    fontSize: 21,
    fontFamily: 'Helvetica-Bold',
    lineHeight: 1.25,
    marginBottom: 9,
  },
  h2: {
    fontSize: 17,
    fontFamily: 'Helvetica-Bold',
    lineHeight: 1.3,
    marginBottom: 8,
  },
  h3: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    lineHeight: 1.35,
    marginBottom: 6,
  },
  h4: {
    fontSize: 12.5,
    fontFamily: 'Helvetica-Bold',
    lineHeight: 1.4,
    marginBottom: 6,
  },
  h5: {
    fontSize: 11.5,
    fontFamily: 'Helvetica-Bold',
    lineHeight: 1.45,
    marginBottom: 5,
  },
  h6: {
    fontSize: 10.5,
    fontFamily: 'Helvetica-Bold',
    lineHeight: 1.45,
    color: '#4b5563',
    marginBottom: 5,
  },
  list: {
    marginBottom: 6,
    paddingLeft: 12,
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  listMarker: {
    width: 14,
    flexShrink: 0,
  },
  listItemContent: {
    flex: 1,
  },
})

const HEADING_STYLE_MAP: Record<string, PdfStyle> = {
  h1: styles.h1,
  h2: styles.h2,
  h3: styles.h3,
  h4: styles.h4,
  h5: styles.h5,
  h6: styles.h6,
}

function renderInlineNodes(
  nodes: SerializedLexicalNode[] | undefined,
  keyPrefix: string,
  inheritBold = false,
): ReactNode {
  if (!nodes || nodes.length === 0) {
    return ' '
  }

  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`

    if (node.type === 'linebreak') {
      return '\n'
    }

    if (node.type === 'text') {
      const textNode = node as SerializedTextNode
      const format = typeof textNode.format === 'number' ? textNode.format : 0
      const isBold = inheritBold || Boolean(format & LEXICAL_FORMAT_BOLD)
      const isItalic = Boolean(format & LEXICAL_FORMAT_ITALIC)
      const isUnderline = Boolean(format & LEXICAL_FORMAT_UNDERLINE)
      const isStrikethrough = Boolean(format & LEXICAL_FORMAT_STRIKETHROUGH)
      const fontSize = resolveFontSizePt(textNode.style)

      const textStyle: PdfStyle = {
        fontFamily: resolveFontFamily(isBold, isItalic),
        textDecoration: resolveTextDecoration(isUnderline, isStrikethrough),
        ...(fontSize ? { fontSize } : {}),
      }

      return (
        <Text key={key} style={textStyle}>
          {textNode.text}
        </Text>
      )
    }

    const elementNode = node as SerializedElementNode
    if (Array.isArray(elementNode.children)) {
      return (
        <Text key={key}>
          {renderInlineNodes(elementNode.children, key, inheritBold)}
        </Text>
      )
    }

    return null
  })
}

function renderBlockNode(
  node: SerializedLexicalNode,
  index: number,
  keyPrefix: string,
): ReactNode {
  const key = `${keyPrefix}-${index}`
  const elementNode = node as SerializedElementNode
  const textAlign = resolveTextAlign(elementNode.format)

  if (node.type === 'heading') {
    const headingStyle = HEADING_STYLE_MAP[elementNode.tag ?? 'h1'] ?? styles.h1
    return (
      <Text
        key={key}
        style={textAlign ? [headingStyle, { textAlign }] : headingStyle}
      >
        {renderInlineNodes(elementNode.children, key, true)}
      </Text>
    )
  }

  if (node.type === 'list') {
    const isNumbered = elementNode.listType === 'number'
    const start = elementNode.start ?? 1
    const items = elementNode.children ?? []

    return (
      <View key={key} style={styles.list}>
        {items.map((item, itemIndex) => {
          const itemElement = item as SerializedElementNode
          const itemKey = `${key}-li-${itemIndex}`
          const itemAlign = resolveTextAlign(itemElement.format)
          const marker = isNumbered ? `${start + itemIndex}.` : '•'

          return (
            <View key={itemKey} style={styles.listItem}>
              <Text style={styles.listMarker}>{marker}</Text>
              <Text
                style={
                  itemAlign
                    ? [styles.listItemContent, { textAlign: itemAlign }]
                    : styles.listItemContent
                }
              >
                {renderInlineNodes(itemElement.children, itemKey)}
              </Text>
            </View>
          )
        })}
      </View>
    )
  }

  if (node.type === 'paragraph') {
    return (
      <Text
        key={key}
        style={textAlign ? [styles.paragraph, { textAlign }] : styles.paragraph}
      >
        {renderInlineNodes(elementNode.children, key)}
      </Text>
    )
  }

  if (Array.isArray(elementNode.children)) {
    return (
      <View key={key}>
        {elementNode.children.map((child, childIndex) =>
          renderBlockNode(child, childIndex, key),
        )}
      </View>
    )
  }

  return null
}

interface ResumePdfDocumentProps {
  /** Resolved Lexical editor state (with `data-field` nodes already substituted). */
  editorStateJson: SerializedEditorState
  pageSize: ResumePageSize
}

/**
 * React-PDF document rendering a resolved Lexical resume state at the selected page size.
 */
export function ResumePdfDocument({
  editorStateJson,
  pageSize,
}: Readonly<ResumePdfDocumentProps>) {
  const rootChildren =
    (editorStateJson.root as SerializedElementNode).children ?? []

  return (
    <Document>
      <Page size={pageSize} style={styles.page}>
        {rootChildren.map((node, index) =>
          renderBlockNode(node, index, 'root'),
        )}
      </Page>
    </Document>
  )
}
