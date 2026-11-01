import { NextResponse, type NextRequest } from 'next/server'

import { currencyForCountry, defaultCurrencies, type CurrencyRoute } from './lib/currencies'
import { visitorCountry } from './lib/visitor-country'

/** How long this server keeps the currency list before asking for it again. */
const CURRENCIES_TTL_MS = 60 * 1000
let currencyCache: { currencies: CurrencyRoute[]; expires: number } | null = null

/**
 * Currencies live in the CMS. The proxy reads them from `/api/currency-map` (a cached static
 * route) and keeps them for a minute; if that fails it uses the built-in defaults rather than erroring.
 */
async function getCurrencies(request: NextRequest): Promise<CurrencyRoute[]> {
  if (currencyCache && currencyCache.expires > Date.now()) return currencyCache.currencies
  try {
    const res = await fetch(new URL('/api/currency-map', request.nextUrl.origin), {
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const { currencies } = (await res.json()) as { currencies: CurrencyRoute[] }
    if (!currencies?.length) throw new Error('No currencies')
    currencyCache = { currencies, expires: Date.now() + CURRENCIES_TTL_MS }
    return currencies
  } catch {
    // Retry soon, but don't hammer a failing endpoint on every request.
    const currencies = currencyCache?.currencies ?? defaultCurrencies
    currencyCache = { currencies, expires: Date.now() + 10 * 1000 }
    return currencies
  }
}

/** The visitor's currency: from their country, then their browser language, then USD. There's no picker. */
export function detectCurrency(request: NextRequest, currencies: CurrencyRoute[]): string {
  return currencyForCountry(currencies, visitorCountry(request.headers)).id
}

/** Rewrites `/pricing` to `/{currency}/pricing` so each currency gets its own statically rendered page. */
export async function proxy(request: NextRequest) {
  const currency = detectCurrency(request, await getCurrencies(request))
  const url = request.nextUrl.clone()
  url.pathname = `/${currency}${url.pathname === '/' ? '' : url.pathname}`

  const response = NextResponse.rewrite(url)
  // The same URL renders differently per currency, so shared caches must not mix them up.
  response.headers.set('Vary', 'Accept-Language')
  response.headers.set('x-tsign-currency', currency)
  return response
}

export const config = {
  // Skip Payload (admin + API), the OG image route, Next internals, static files and metadata routes.
  matcher: ['/((?!api|admin|og|_next|assets|favicon\\.ico|sitemap\\.xml|robots\\.txt|.*\\.[a-zA-Z0-9]+$).*)'],
}
