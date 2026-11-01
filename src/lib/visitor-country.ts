/**
 * The visitor's country from the request: the host's geo header, then the browser language.
 * Shared by `src/proxy.ts` (currency) and `/api/visitor-country` (the checkout form's default).
 */

/**
 * Country headers set by common hosts/CDNs. On EC2, put CloudFront in front, or have nginx's
 * GeoIP2 module set `X-Country-Code`, otherwise detection falls back to Accept-Language.
 */
const COUNTRY_HEADERS = [
  'x-vercel-ip-country',
  'cf-ipcountry',
  'cloudfront-viewer-country',
  'x-country-code',
]

/** The country from the host's geo headers, or null. */
function geoCountry(headers: Headers): string | null {
  for (const name of COUNTRY_HEADERS) {
    const country = headers.get(name)?.toUpperCase()
    if (country && /^[A-Z]{2}$/.test(country) && country !== 'XX') return country
  }
  return null
}

/** "en-IN,en;q=0.9" -> "IN". */
function countryFromAcceptLanguage(header: string | null) {
  for (const part of header?.split(',') ?? []) {
    const region = part.split(';')[0].trim().split('-')[1]
    if (region && /^[a-z]{2}$/i.test(region)) return region.toUpperCase()
  }
  return null
}

/** The geo country, else the browser language's country, else null. */
export const visitorCountry = (headers: Headers) =>
  geoCountry(headers) ?? countryFromAcceptLanguage(headers.get('accept-language'))
