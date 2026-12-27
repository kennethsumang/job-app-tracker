import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import Box from '@mui/material/Box'
import { type RefObject, useCallback, useEffect, useState } from 'react'
import { RESUME_PAGE_MARGIN_PX } from '../constants/pageSizes'

const PAGE_GAP_PX = 20
const HEADING_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6'])

function getBlockLineHeightPx(
  block: HTMLElement,
  lineHeightCache: Map<string, number>,
): number {
  const canCache = !block.style.fontSize && !block.style.lineHeight
  if (canCache) {
    const cached = lineHeightCache.get(block.tagName)
    if (cached !== undefined) return cached
  }

  const computed = window.getComputedStyle(block)
  const parsedLineHeight = Number.parseFloat(computed.lineHeight)
  const lineHeight =
    Number.isFinite(parsedLineHeight) && parsedLineHeight > 0
      ? parsedLineHeight
      : (Number.parseFloat(computed.fontSize) || 14.67) * 1.5

  if (canCache) {
    lineHeightCache.set(block.tagName, lineHeight)
  }
  return lineHeight
}

/**
 * Only headings and short (1–2 line) blocks should jump whole to the next page.
 * Multi-line paragraphs (3+ lines) stay on the current page and flow across the
 * page break so large summaries/fields don't leave giant gaps and start on Page 2.
 */
function shouldKeepBlockTogether(
  block: HTMLElement,
  blockHeight: number,
  printableHeight: number,
  lineHeightCache: Map<string, number>,
): boolean {
  if (blockHeight > printableHeight) return false
  if (HEADING_TAGS.has(block.tagName)) return true
  const lineHeight = getBlockLineHeightPx(block, lineHeightCache)
  return blockHeight <= lineHeight * 2.5
}

function clearPageSpacers(rootEl: HTMLElement): void {
  const spaced = rootEl.querySelectorAll<HTMLElement>(
    '[data-resume-page-spacer="true"]',
  )
  for (const el of spaced) {
    el.style.marginTop = ''
    delete el.dataset.resumePageSpacer
  }
}

function collectPaginatableBlocks(rootEl: HTMLElement): HTMLElement[] {
  const blocks: HTMLElement[] = []
  for (const child of Array.from(rootEl.children)) {
    if (!(child instanceof HTMLElement)) continue
    if (
      (child.tagName === 'UL' || child.tagName === 'OL') &&
      child.children.length > 0
    ) {
      for (const item of Array.from(child.children)) {
        if (item instanceof HTMLElement) blocks.push(item)
      }
    } else {
      blocks.push(child)
    }
  }
  return blocks
}

interface PendingSpacer {
  block: HTMLElement
  marginTopPx: number
}

interface PaginationPlan {
  pendingSpacers: PendingSpacer[]
  totalPages: number
}

function computeExtraSpacerMargin(
  block: HTMLElement,
  blockTop: number,
  nextPageIndex: number,
  pageStride: number,
): { extraMargin: number; spacer: PendingSpacer | null } {
  const nextPrintableTop = nextPageIndex * pageStride + RESUME_PAGE_MARGIN_PX
  const extraMargin = nextPrintableTop - blockTop
  if (extraMargin <= 0) {
    return { extraMargin: 0, spacer: null }
  }
  const computedTop = Number.parseFloat(
    window.getComputedStyle(block).marginTop || '0',
  )
  return {
    extraMargin,
    spacer: { block, marginTopPx: computedTop + extraMargin },
  }
}

/**
 * Read phase: measures all blocks without mutating the DOM to avoid layout thrashing.
 */
function computePaginationPlan(
  blocks: HTMLElement[],
  sheetTop: number,
  pageHeightPx: number,
  printableHeight: number,
): PaginationPlan {
  const pageStride = pageHeightPx + PAGE_GAP_PX
  const lineHeightCache = new Map<string, number>()
  const pendingSpacers: PendingSpacer[] = []

  let currentPageIndex = 0
  let maxPageIndex = 0
  let hasBlockOnCurrentPage = false
  let cumulativeOffset = 0

  for (const block of blocks) {
    const rect = block.getBoundingClientRect()
    const blockTop = rect.top - sheetTop + cumulativeOffset
    const blockBottom = rect.bottom - sheetTop + cumulativeOffset

    const blockStartPage = Math.max(
      currentPageIndex,
      Math.floor(Math.max(0, blockTop) / pageStride),
    )
    if (blockStartPage > currentPageIndex) {
      currentPageIndex = blockStartPage
      hasBlockOnCurrentPage = false
    }

    const printableBottom =
      currentPageIndex * pageStride + pageHeightPx - RESUME_PAGE_MARGIN_PX
    const shouldPushToNextPage =
      hasBlockOnCurrentPage &&
      blockBottom > printableBottom + 1 &&
      shouldKeepBlockTogether(
        block,
        rect.height,
        printableHeight,
        lineHeightCache,
      )

    if (shouldPushToNextPage) {
      const nextPageIndex = currentPageIndex + 1
      const { extraMargin, spacer } = computeExtraSpacerMargin(
        block,
        blockTop,
        nextPageIndex,
        pageStride,
      )
      if (spacer) {
        pendingSpacers.push(spacer)
        cumulativeOffset += extraMargin
      }
      currentPageIndex = nextPageIndex
      maxPageIndex = Math.max(maxPageIndex, nextPageIndex)
      hasBlockOnCurrentPage = true
      continue
    }

    const endPageIndex = Math.max(
      currentPageIndex,
      Math.floor(Math.max(0, blockBottom - 1) / pageStride),
    )
    currentPageIndex = endPageIndex
    maxPageIndex = Math.max(maxPageIndex, endPageIndex)
    hasBlockOnCurrentPage = true
  }

  return {
    pendingSpacers,
    totalPages: Math.max(1, maxPageIndex + 1),
  }
}

interface PaginationPluginProps {
  /** Ref to the page sheet container whose min-height expands per page. */
  sheetRef: RefObject<HTMLElement | null>
  /** Full single-page height in CSS pixels (at 96 DPI). */
  pageHeightPx: number
}

/**
 * Paginates Lexical blocks visually in the DOM so every page has a 1-inch top
 * and bottom margin separated by a clean page gap, without mutating the
 * underlying Lexical editor state or serialized JSON.
 *
 * Blocks taller than a single printable page stay on the current page and flow
 * naturally across page breaks instead of being pushed whole to the next page.
 */
export function PaginationPlugin({
  sheetRef,
  pageHeightPx,
}: Readonly<PaginationPluginProps>) {
  const [editor] = useLexicalComposerContext()
  const [pageCount, setPageCount] = useState(1)

  const layoutPages = useCallback(() => {
    const rootEl = editor.getRootElement()
    const sheetEl = sheetRef.current
    const printableHeight = pageHeightPx - RESUME_PAGE_MARGIN_PX * 2
    if (!rootEl || !sheetEl || printableHeight <= 0) {
      return
    }

    clearPageSpacers(rootEl)

    const blocks = collectPaginatableBlocks(rootEl)
    const sheetTop = sheetEl.getBoundingClientRect().top
    const { pendingSpacers, totalPages } = computePaginationPlan(
      blocks,
      sheetTop,
      pageHeightPx,
      printableHeight,
    )

    // Write phase: apply all spacer margins and sheet height in a single batch.
    for (const { block, marginTopPx } of pendingSpacers) {
      block.style.marginTop = `${marginTopPx}px`
      block.dataset.resumePageSpacer = 'true'
    }

    const totalHeightPx =
      totalPages * pageHeightPx + (totalPages - 1) * PAGE_GAP_PX
    const nextMinHeight = `${totalHeightPx}px`
    if (sheetEl.style.minHeight !== nextMinHeight) {
      sheetEl.style.minHeight = nextMinHeight
    }
    setPageCount(totalPages)
  }, [editor, pageHeightPx, sheetRef])

  useEffect(() => {
    let rafId = 0
    const scheduleLayout = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(layoutPages)
    }

    scheduleLayout()

    const unregisterUpdate = editor.registerUpdateListener(
      ({ dirtyElements, dirtyLeaves }) => {
        if (dirtyElements.size === 0 && dirtyLeaves.size === 0) {
          return
        }
        scheduleLayout()
      },
    )

    const rootEl = editor.getRootElement()
    let observer: ResizeObserver | undefined
    if (rootEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(scheduleLayout)
      observer.observe(rootEl)
    }

    return () => {
      cancelAnimationFrame(rafId)
      unregisterUpdate()
      observer?.disconnect()
    }
  }, [editor, layoutPages])

  if (pageCount <= 1) {
    return null
  }

  return (
    <>
      {Array.from({ length: pageCount - 1 }, (_, idx) => {
        const pageNumber = idx + 2
        const gapTopPx = (idx + 1) * pageHeightPx + idx * PAGE_GAP_PX
        return (
          <Box
            key={pageNumber}
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: `${gapTopPx}px`,
              left: -1,
              right: -1,
              height: `${PAGE_GAP_PX}px`,
              bgcolor: 'action.hover',
              borderTop: 1,
              borderBottom: 1,
              borderColor: 'divider',
              pointerEvents: 'none',
              userSelect: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              px: 1.5,
              zIndex: 1,
            }}
          >
            <Box
              component="span"
              sx={{
                fontSize: '0.68rem',
                fontWeight: 600,
                letterSpacing: '0.02em',
                color: 'text.secondary',
              }}
            >
              Page {pageNumber}
            </Box>
          </Box>
        )
      })}
    </>
  )
}
