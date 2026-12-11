/**
 * Convert a Date into the user's local YYYY-MM-DD key using JS getTimezoneOffset()
 * (minutes behind UTC, e.g. UTC+5:30 -> -330).
 */
export function toUserDateKey(date: Date, tzOffsetMinutes = 0): string {
  const shifted = new Date(date.getTime() - tzOffsetMinutes * 60_000);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Return the UTC Date representing 00:00:00.000 of the user's current local day.
 */
export function getUserStartOfToday(now = new Date(), tzOffsetMinutes = 0): Date {
  const shifted = new Date(now.getTime() - tzOffsetMinutes * 60_000);
  shifted.setUTCHours(0, 0, 0, 0);
  return new Date(shifted.getTime() + tzOffsetMinutes * 60_000);
}

/**
 * Parse tzOffset query parameter safely (clamped to valid UTC offsets).
 */
export function parseTzOffset(raw: string | undefined): number {
  if (!raw) return 0;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < -840 || parsed > 840) {
    return 0;
  }
  return Math.trunc(parsed);
}
