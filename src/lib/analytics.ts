/**
 * The Google tag ID from `NEXT_PUBLIC_GA_ID`: a GA4 measurement ID (`G-…`) or a
 * Tag Manager container ID (`GTM-…`). Returns null when it's unset or malformed,
 * because it's written into an inline script. Read at build time.
 */
export function gaMeasurementId(): string | null {
  const id = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? ''
  return /^(G|GTM)-[A-Z0-9]+$/.test(id) ? id : null
}
