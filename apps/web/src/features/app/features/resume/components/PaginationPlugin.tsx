import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import Box from '@mui/material/Box'
import { type RefObject, useCallback, useEffect, useState } from 'react'
import { RESUME_PAGE_MARGIN_PX } from '../constants/pageSizes'

const PAGE_GAP_PX = 20
const HEADING_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6'])

function getBlockLineHeightPx(block: HTMLElement): number {
  const computed = window.getComputedStyle(block)
  const parsedLineHeight = Number.parseFloat(computed.lineHeight)
  if (Number.isFinite(parsedLineHeight) && parsedLineHeight > 0) {
    return parsedLineHeight
  }
  const fontSize = Number.parseFloat(computed.fontSize) || 14.67
  return fontSize * 1.5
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
): boolean {
  if (blockHeight > printableHeight) return false
  if (HEADING_TAGS.has(block.tagName)) return true
  const lineHeight = getBlockLineHeightPx(block)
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

function applyPageSpacer(block: HTMLElement, extraMargin: number): void {
  if (extraMargin <= 0) return
  const computedTop = Number.parseFloat(
    window.getComputedStyle(block).marginTop || '0',
  )
  block.style.marginTop = `${computedTop + extraMargin}px`
  block.dataset.resumePageSpacer = 'true'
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
    const pageStride = pageHeightPx + PAGE_GAP_PX

    let currentPageIndex = 0
    let maxPageIndex = 0
    let hasBlockOnCurrentPage = false

    for (const block of blocks) {
      const rect = block.getBoundingClientRect()
      const blockTop = rect.top - sheetTop
      const blockBottom = rect.bottom - sheetTop
      const blockHeight = rect.height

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

      const keepTogether = shouldKeepBlockTogether(
        block,
        blockHeight,
        printableHeight,
      )
      if (
        hasBlockOnCurrentPage &&
        keepTogether &&
        blockBottom > printableBottom + 1
      ) {
        const nextPageIndex = currentPageIndex + 1
        const nextPrintableTop =
          nextPageIndex * pageStride + RESUME_PAGE_MARGIN_PX
        applyPageSpacer(block, nextPrintableTop - blockTop)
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

    const totalPages = Math.max(1, maxPageIndex + 1)
    const totalHeightPx =
      totalPages * pageHeightPx + (totalPages - 1) * PAGE_GAP_PX
    sheetEl.style.minHeight = `${totalHeightPx}px`
    setPageCount(totalPages)
  }, [editor, pageHeightPx, sheetRef])

  useEffect(() => {
    let rafId = 0
    const scheduleLayout = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(layoutPages)
    }

    scheduleLayout()

    const unregisterUpdate = editor.registerUpdateListener(() => {
      scheduleLayout()
    })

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
