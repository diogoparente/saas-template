/**
 * Return today as an ISO date string (YYYY-MM-DD).
 * Accepts an optional override for testing.
 */
export function todayISO(today?: Date | string): string {
  const d = today ? new Date(today) : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Return the ISO date string N calendar days from today.
 * Negative values go into the past.
 */
export function daysFromNow(days: number, today?: Date | string): string {
  const d = today ? new Date(today) : new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Return the ISO date string N calendar days before today.
 */
export function daysAgo(days: number, today?: Date | string): string {
  return daysFromNow(-days, today);
}
