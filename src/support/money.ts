/** Reads a price such as "$1,400.85" as the number 1400.85. */
export function parseMoney(text: string | null): number {
  return Number((text ?? '').replace(/[^0-9.]/g, ''));
}