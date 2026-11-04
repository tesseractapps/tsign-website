/**
 * The Google Analytics 4 measurement ID (`G-…`) from `NEXT_PUBLIC_GA_ID`, or null when unset or
 * malformed (it's written into an inline script). Read at build time.
 */
export function gaMeasurementId(): string | null {
  const id = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? ''
  return /^G-[A-Z0-9]+$/.test(id) ? id : null
}
