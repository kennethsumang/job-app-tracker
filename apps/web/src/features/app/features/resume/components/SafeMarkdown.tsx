import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { Fragment, memo, type ReactNode } from 'react'

interface SafeMarkdownProps {
  content: string
}

interface MarkdownListItem {
  id: string
  text: string
}

type MarkdownBlock =
  | { id: string; kind: 'heading'; level: number; text: string }
  | { id: string; kind: 'ul'; items: MarkdownListItem[] }
  | { id: string; kind: 'ol'; items: MarkdownListItem[] }
  | { id: string; kind: 'paragraph'; text: string }

interface InlineSegment {
  id: string
  text: string
}

const HEADING_REGEX = /^(#{1,6})\s+(.+)$/
const UL_ITEM_REGEX = /^[-*•]\s+/
const OL_ITEM_REGEX = /^\d+\.\s+/
const INLINE_TOKEN_REGEX = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g

function tokenizeInline(text: string, prefix: string): InlineSegment[] {
  const parts = text.split(INLINE_TOKEN_REGEX)
  const segments: InlineSegment[] = []
  let offset = 0
  for (const part of parts) {
    if (part.length > 0) {
      segments.push({ id: `${prefix}-${offset}`, text: part })
      offset += part.length
    }
  }
  return segments
}

/**
 * Renders inline markdown (**bold**, *italic*, `code`) strictly as React nodes.
 * Raw HTML and URLs are never interpreted, preventing XSS.
 */
function renderInline(text: string, prefix: string): ReactNode[] {
  return tokenizeInline(text, prefix).map(({ id, text: part }) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <Box
          key={id}
          component="strong"
          sx={{ fontWeight: 600, color: 'text.primary' }}
        >
          {part.slice(2, -2)}
        </Box>
      )
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <Box
          key={id}
          component="code"
          sx={{
            px: 0.5,
            py: 0.125,
            borderRadius: 0.75,
            bgcolor: 'action.hover',
            fontFamily: 'monospace',
            fontSize: '0.85em',
          }}
        >
          {part.slice(1, -1)}
        </Box>
      )
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <Box key={id} component="em">
          {part.slice(1, -1)}
        </Box>
      )
    }
    return <Fragment key={id}>{part}</Fragment>
  })
}

function isSpecialLine(trimmed: string): boolean {
  return (
    trimmed === '' ||
    HEADING_REGEX.test(trimmed) ||
    UL_ITEM_REGEX.test(trimmed) ||
    OL_ITEM_REGEX.test(trimmed)
  )
}

function readListItems(
  lines: string[],
  startIndex: number,
  pattern: RegExp,
  blockId: string,
): { items: MarkdownListItem[]; nextIndex: number } {
  const items: MarkdownListItem[] = []
  let cursor = startIndex
  while (cursor < lines.length && pattern.test(lines[cursor].trim())) {
    items.push({
      id: `${blockId}-item-${cursor}`,
      text: lines[cursor].trim().replace(pattern, ''),
    })
    cursor += 1
  }
  return { items, nextIndex: cursor }
}

function readParagraph(
  lines: string[],
  startIndex: number,
): { text: string; nextIndex: number } {
  const paragraphLines: string[] = []
  let cursor = startIndex
  while (cursor < lines.length && !isSpecialLine(lines[cursor].trim())) {
    paragraphLines.push(lines[cursor].trim())
    cursor += 1
  }
  return { text: paragraphLines.join(' '), nextIndex: cursor }
}

function parseMarkdownBlocks(content: string): MarkdownBlock[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: MarkdownBlock[] = []
  let index = 0

  while (index < lines.length) {
    const trimmed = lines[index].trim()
    if (!trimmed) {
      index += 1
      continue
    }

    const blockId = `md-block-${index}`
    const headingMatch = trimmed.match(HEADING_REGEX)
    if (headingMatch) {
      blocks.push({
        id: blockId,
        kind: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      })
      index += 1
    } else if (UL_ITEM_REGEX.test(trimmed)) {
      const { items, nextIndex } = readListItems(
        lines,
        index,
        UL_ITEM_REGEX,
        blockId,
      )
      blocks.push({ id: blockId, kind: 'ul', items })
      index = nextIndex
    } else if (OL_ITEM_REGEX.test(trimmed)) {
      const { items, nextIndex } = readListItems(
        lines,
        index,
        OL_ITEM_REGEX,
        blockId,
      )
      blocks.push({ id: blockId, kind: 'ol', items })
      index = nextIndex
    } else {
      const { text, nextIndex } = readParagraph(lines, index)
      blocks.push({ id: blockId, kind: 'paragraph', text })
      index = nextIndex
    }
  }

  return blocks
}

function renderListBlock(
  id: string,
  component: 'ul' | 'ol',
  items: MarkdownListItem[],
): ReactNode {
  return (
    <Box
      key={id}
      component={component}
      sx={{ m: 0, pl: 2.5, '& li + li': { mt: 0.5 } }}
    >
      {items.map((item) => (
        <Typography
          key={item.id}
          component="li"
          variant="body2"
          color="text.secondary"
        >
          {renderInline(item.text, item.id)}
        </Typography>
      ))}
    </Box>
  )
}

function renderBlock(block: MarkdownBlock, isFirst: boolean): ReactNode {
  switch (block.kind) {
    case 'heading':
      return (
        <Typography
          key={block.id}
          component={block.level <= 2 ? 'h3' : 'h4'}
          variant="subtitle2"
          sx={{
            fontWeight: 700,
            color: 'text.primary',
            mt: isFirst ? 0 : 1,
            mb: 0.5,
          }}
        >
          {renderInline(block.text, block.id)}
        </Typography>
      )

    case 'ul':
      return renderListBlock(block.id, 'ul', block.items)

    case 'ol':
      return renderListBlock(block.id, 'ol', block.items)

    case 'paragraph':
      return (
        <Typography key={block.id} variant="body2" color="text.secondary">
          {renderInline(block.text, block.id)}
        </Typography>
      )
  }
}

/**
 * Lightweight, XSS-safe Markdown renderer for LLM feedback.
 * Supports headings, bullet/numbered lists, paragraphs, bold, italic, and inline code
 * without `dangerouslySetInnerHTML` or raw HTML evaluation.
 */
export const SafeMarkdown = memo(function SafeMarkdown({
  content,
}: Readonly<SafeMarkdownProps>) {
  const blocks = parseMarkdownBlocks(content)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      {blocks.map((block, index) => renderBlock(block, index === 0))}
    </Box>
  )
})
