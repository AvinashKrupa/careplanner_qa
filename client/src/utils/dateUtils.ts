export const toLocal = (date: Date): Date => {
  const d = new Date(date);
  return new Date(d.getTime() + d.getTimezoneOffset() * -60000);
};

/**
 * Returns null if the provided date string is invalid or equals the sentinel invalid time.
 *
 * @param dateStr - ISO date string to validate
 * @returns string | null
 */
export function sanitizeTime(
  dateStr: string | null | undefined,
): string | null {
  if (!dateStr) return null;

  const INVALID_TIME = '0001-01-01T00:00:00';

  // Normalize input (remove milliseconds/Z for comparison)
  const normalized = dateStr.split('.')[0].replace('Z', '');

  // Check sentinel value
  if (normalized === INVALID_TIME) {
    return null;
  }

  // Check if it is a valid date
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) {
    return null;
  }

  return dateStr;
}
