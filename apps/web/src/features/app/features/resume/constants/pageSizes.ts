/** Standard resume page sizes supported in the editor preview and PDF export. */
export type ResumePageSize = 'A4' | 'LETTER' | 'LEGAL'

export interface ResumePageSizeConfig {
  id: ResumePageSize
  label: string
  dimensionsLabel: string
  /** CSS width for 1:1 physical-ratio preview rendering. */
  widthCss: string
  /** CSS minimum height for 1:1 physical-ratio preview rendering. */
  minHeightCss: string
  /** Page height in CSS pixels (at 96 DPI) for page-break separator guides. */
  heightPx: number
}

export const DEFAULT_RESUME_PAGE_SIZE: ResumePageSize = 'A4'

/** Standard 1-inch margin applied to all sides of every page (editor, preview, and PDF). */
export const RESUME_PAGE_MARGIN_PT = 72
export const RESUME_PAGE_MARGIN_PX = 96

export const RESUME_PAGE_SIZES: Record<ResumePageSize, ResumePageSizeConfig> = {
  A4: {
    id: 'A4',
    label: 'A4',
    dimensionsLabel: '210 × 297 mm',
    widthCss: '210mm',
    minHeightCss: '297mm',
    heightPx: Math.round((297 / 25.4) * 96),
  },
  LETTER: {
    id: 'LETTER',
    label: 'Letter',
    dimensionsLabel: '8.5 × 11 in',
    widthCss: '8.5in',
    minHeightCss: '11in',
    heightPx: 11 * 96,
  },
  LEGAL: {
    id: 'LEGAL',
    label: 'Legal',
    dimensionsLabel: '8.5 × 14 in',
    widthCss: '8.5in',
    minHeightCss: '14in',
    heightPx: 14 * 96,
  },
}

export const RESUME_PAGE_SIZE_OPTIONS: readonly ResumePageSizeConfig[] = [
  RESUME_PAGE_SIZES.A4,
  RESUME_PAGE_SIZES.LETTER,
  RESUME_PAGE_SIZES.LEGAL,
]
