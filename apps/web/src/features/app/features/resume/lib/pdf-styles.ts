/** Lexical text format bitmask flags used when translating nodes to PDF styles. */
export const LEXICAL_FORMAT_BOLD = 1
export const LEXICAL_FORMAT_ITALIC = 2
export const LEXICAL_FORMAT_STRIKETHROUGH = 4
export const LEXICAL_FORMAT_UNDERLINE = 8

export type ResolvedTextAlign = 'left' | 'center' | 'right' | 'justify'

export type ResolvedTextDecoration =
  | 'underline'
  | 'line-through'
  | 'underline line-through'

/**
 * Resolves a Lexical inline CSS `font-size` (`px` or `pt`) into PDF points.
 */
export function resolveFontSizePt(inlineStyle: string): number | undefined {
  const match = /font-size:\s*([\d.]+)(px|pt)/i.exec(inlineStyle)
  if (!match) return undefined
  const value = Number.parseFloat(match[1])
  if (!Number.isFinite(value) || value <= 0) return undefined
  return match[2].toLowerCase() === 'px' ? value * 0.75 : value
}

/**
 * Resolves a Lexical block format value into a valid PDF text alignment.
 */
export function resolveTextAlign(
  format: string | number | undefined,
): ResolvedTextAlign | undefined {
  if (
    format === 'left' ||
    format === 'center' ||
    format === 'right' ||
    format === 'justify'
  ) {
    return format
  }
  return undefined
}

/**
 * Resolves the built-in PDF Helvetica font family variant for bold/italic flags.
 */
export function resolveFontFamily(isBold: boolean, isItalic: boolean): string {
  if (isBold && isItalic) return 'Helvetica-BoldOblique'
  if (isBold) return 'Helvetica-Bold'
  if (isItalic) return 'Helvetica-Oblique'
  return 'Helvetica'
}

/**
 * Resolves PDF `textDecoration` from underline and strikethrough flags.
 */
export function resolveTextDecoration(
  isUnderline: boolean,
  isStrikethrough: boolean,
): ResolvedTextDecoration | undefined {
  if (isUnderline && isStrikethrough) return 'underline line-through'
  if (isUnderline) return 'underline'
  if (isStrikethrough) return 'line-through'
  return undefined
}
