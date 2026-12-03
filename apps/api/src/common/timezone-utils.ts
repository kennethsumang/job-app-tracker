/**
 * Timezone-aware date utilities using the platform Intl API.
 *
 * All datetimes in the database are stored as UTC.  These helpers convert
 * between UTC `Date` objects and ISO 8601 strings expressed in a given IANA
 * timezone (e.g. "America/New_York").
 */

/**
 * Get the UTC offset in milliseconds for a given date in a given timezone.
 * Positive means the timezone is *ahead* of UTC (e.g. +05:30 → +19 800 000 ms).
 */
function getTimezoneOffsetMs(date: Date, timezone: string): number {
  const tzStr = date.toLocaleString('sv-SE', { timeZone: timezone });
  const utcStr = date.toLocaleString('sv-SE', { timeZone: 'UTC' });
  return new Date(tzStr).getTime() - new Date(utcStr).getTime();
}

/**
 * Return the UTC offset as a string like "+05:30" or "-04:00".
 */
function getTimezoneOffsetString(date: Date, timezone: string): string {
  const diffMs = getTimezoneOffsetMs(date, timezone);
  const diffMin = Math.round(diffMs / 60_000);
  const sign = diffMin >= 0 ? '+' : '-';
  const absMin = Math.abs(diffMin);
  const hours = Math.floor(absMin / 60);
  const minutes = absMin % 60;
  return `${sign}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Convert a **UTC** `Date` to an ISO 8601 string expressed in `timezone`.
 *
 * @example
 *   const utc = new Date('2026-07-20T18:00:00.000Z');
 *   formatInTimezone(utc, 'America/New_York');
 *   // → "2026-07-20T14:00:00.000-04:00"
 */
export function formatInTimezone(date: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    fractionalSecondDigits: 3,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }

  const offset = getTimezoneOffsetString(date, timezone);
  const frac = map.fractionalSecond ?? '000';
  return `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}:${map.second}.${frac}${offset}`;
}

/**
 * Convert a datetime string that represents a moment **in the given
 * `timezone`** to a UTC `Date`.
 *
 * If the string already carries an explicit timezone offset (ends with `Z` or
 * `±HH:MM` / `±HHMM`), it is parsed as-is and the `timezone` parameter is
 * ignored for the conversion.
 *
 * @param dateStr  ISO datetime string, e.g. `"2026-07-01T00:00:00"`
 * @param timezone IANA timezone, e.g. `"Asia/Manila"`
 * @returns        Equivalent UTC `Date`
 *
 * @example
 *   fromTimezoneToUtc('2026-07-20T14:00:00', 'America/New_York');
 *   // → Date representing 2026-07-20T18:00:00.000Z (EDT is UTC-4)
 */
export function fromTimezoneToUtc(dateStr: string, timezone: string): Date {
  const naive = new Date(dateStr);
  if (Number.isNaN(naive.getTime())) {
    throw new TypeError(`Invalid date string: ${dateStr}`);
  }

  // If the string has explicit timezone info, return as UTC directly.
  if (dateStr.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(dateStr) || /[+-]\d{4}$/.test(dateStr)) {
    return naive;
  }

  // Interpret the naive datetime as belonging to `timezone` and convert to UTC.
  const offsetMs = getTimezoneOffsetMs(naive, timezone);
  return new Date(naive.getTime() - offsetMs);
}
