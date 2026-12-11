/**
 * Format total seconds into MM:SS for the study timer display.
 */
export function formatTimerDisplay(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Format minutes into human-readable hours and minutes (e.g. "1h 45m" or "45m").
 */
export function formatDurationMinutes(totalMinutes) {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const minutes = safe % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

/**
 * Return local YYYY-MM-DD key for a Date or ISO string.
 */
export function getLocalDateKey(input = new Date()) {
  const date = input instanceof Date ? input : new Date(input);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Return short weekday label (e.g. "Mon") for a YYYY-MM-DD key or Date.
 */
export function getShortWeekday(dateInput) {
  const date =
    typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
      ? new Date(`${dateInput}T12:00:00`)
      : new Date(dateInput);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Return last N days as YYYY-MM-DD keys in chronological order (oldest -> today).
 */
export function getLastNDaysKeys(days = 7) {
  const keys = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    keys.push(getLocalDateKey(d));
  }
  return keys;
}
