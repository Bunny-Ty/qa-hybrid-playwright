/**
 * Returns a date as YYYY-MM-DD, counted back from today in UTC (the server time).
 * dateYearsAgo(18) is exactly 18 years ago; dateYearsAgo(18, 1) is one day later;
 * dateYearsAgo(-1) is one year in the future.
 */
export function dateYearsAgo(years: number, extraDays = 0): string {
  const date = new Date();
  date.setUTCFullYear(date.getUTCFullYear() - years);
  date.setUTCDate(date.getUTCDate() + extraDays);
  return date.toISOString().slice(0, 10);
}