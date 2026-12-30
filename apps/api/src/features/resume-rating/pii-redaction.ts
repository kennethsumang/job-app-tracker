const MAILTO_REGEX = /\bmailto:[^\s<>()[\]"']+/gi;
const TEL_REGEX = /\btel:[^\s<>()[\]"']+/gi;
const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const URL_REGEX = /\b(?:https?:\/\/|www\.)[^\s<>()[\]"']*[^\s<>()[\]"'.,;:!?]/gi;
const BARE_PROFILE_URL_REGEX = /\b(?:linkedin\.com\/in|github\.com)\/[A-Za-z0-9._%-]*[A-Za-z0-9_%-]\/?/gi;
const LABELED_ADDRESS_REGEX = /(^|\n)([ \t]*(?:address|street|residence)\s*:\s*)([^\n]+)/gi;
const LABELED_PHONE_REGEX = /(^|\n)([ \t]*(?:phone|tel|telephone|mobile|cell)\s*:\s*)([+\d][\d\s().-]{5,}\d)/gi;
const SSN_REGEX = /(?<!\d)\d{3}[-\s]\d{2}[-\s]\d{4}(?!\d)/g;
const INTERNATIONAL_COMPACT_PHONE_REGEX = /(?<![\w$€£¥])\+\d{8,15}(?!\w)/g;
const PHONE_CANDIDATE_REGEX =
  /(?<![\w$€£¥])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{1,4}\)[\s.-]?)?\d{2,4}(?:[\s.-]\d{2,4}){1,3}(?:\s*(?:ext\.?|x)\s*\d{1,5})?(?!\w)/gi;

const YEAR_RANGE_REGEX = /^(?:19|20)\d{2}[\s.-]+(?:19|20)\d{2}$/;
const ISO_DATE_REGEX = /^(?:19|20)\d{2}[-.\s](?:0?[1-9]|1[0-2])[-.\s](?:0?[1-9]|[12]\d|3[01])$/;
const DMY_OR_MDY_DATE_REGEX = /^(?:0?[1-9]|[12]\d|3[01])[-.\s](?:0?[1-9]|[12]\d|3[01])[-.\s](?:19|20)\d{2}$/;

function isLikelyPhoneNumber(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (YEAR_RANGE_REGEX.test(trimmed) || ISO_DATE_REGEX.test(trimmed) || DMY_OR_MDY_DATE_REGEX.test(trimmed)) {
    return false;
  }

  const mainPart = trimmed.replace(/\s*(?:ext\.?|x)\s*\d{1,5}$/i, '');
  const digits = mainPart.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return false;
  }

  const hasInternationalPrefix = mainPart.startsWith('+');
  const hasParentheses = mainPart.includes('(') && mainPart.includes(')');
  const separatorCount = (mainPart.match(/[\s.-]+/g) ?? []).length;

  // Require >= 10 digits, international prefix, parentheses, or multiple separator groups
  // so plain numeric ranges like "100-2000" are not misclassified as phone numbers.
  return digits.length >= 10 || hasInternationalPrefix || hasParentheses || separatorCount >= 2;
}

/**
 * Redacts common PII patterns (emails, phone numbers, URLs, SSNs, labeled addresses)
 * with neutral placeholders before sending resume text to an external AI provider.
 */
export function redactResumePii(input: string): string {
  return input
    .replace(MAILTO_REGEX, '[REDACTED_EMAIL]')
    .replace(TEL_REGEX, '[REDACTED_PHONE]')
    .replace(EMAIL_REGEX, '[REDACTED_EMAIL]')
    .replace(URL_REGEX, '[REDACTED_URL]')
    .replace(BARE_PROFILE_URL_REGEX, '[REDACTED_URL]')
    .replace(LABELED_ADDRESS_REGEX, '$1$2[REDACTED_ADDRESS]')
    .replace(LABELED_PHONE_REGEX, '$1$2[REDACTED_PHONE]')
    .replace(SSN_REGEX, '[REDACTED_ID]')
    .replace(INTERNATIONAL_COMPACT_PHONE_REGEX, '[REDACTED_PHONE]')
    .replace(PHONE_CANDIDATE_REGEX, (match) => (isLikelyPhoneNumber(match) ? '[REDACTED_PHONE]' : match));
}
