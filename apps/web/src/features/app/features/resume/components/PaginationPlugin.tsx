import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import Box from '@mui/material/Box'
import { type RefObject, useCallback, useEffect, useState } from 'react'
import { RESUME_PAGE_MARGIN_PX } from '../constants/pageSizes'

const PAGE_GAP_PX = 20

function clearPageSpacers(blocks: HTMLElement[]): void {
  for (const block of blocks) {
    if (block.dataset.resumePageSpacer === 'true') {
      block.style.marginTop = ''
      delete block.dataset.resumePageSpacer
    }
  }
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
 * Paginates top-level Lexical blocks visually in the DOM so every page has a
 * 1-inch top and bottom margin separated by a clean page gap, without mutating
 * the underlying Lexical editor state or serialized JSON.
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
    if (!rootEl || !sheetEl || pageHeightPx <= RESUME_PAGE_MARGIN_PX * 2) {
      return
    }

    const blocks = Array.from(rootEl.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    )

    clearPageSpacers(blocks)

    const sheetTop = sheetEl.getBoundingClientRect().top
    let currentPageIndex = 0
    let hasBlockOnCurrentPage = false

    for (const block of blocks) {
      const rect = block.getBoundingClientRect()
      const blockTop = rect.top - sheetTop
      const blockBottom = rect.bottom - sheetTop
      const currentPageTop = currentPageIndex * (pageHeightPx + PAGE_GAP_PX)
      const printableBottom =
        currentPageTop + pageHeightPx - RESUME_PAGE_MARGIN_PX

      if (hasBlockOnCurrentPage && blockBottom > printableBottom + 1) {
        const nextPageIndex = currentPageIndex + 1
        const nextPrintableTop =
          nextPageIndex * (pageHeightPx + PAGE_GAP_PX) + RESUME_PAGE_MARGIN_PX
        applyPageSpacer(block, nextPrintableTop - blockTop)
        currentPageIndex = nextPageIndex
      }

      hasBlockOnCurrentPage = true
    }

    const totalPages = Math.max(1, currentPageIndex + 1)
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
