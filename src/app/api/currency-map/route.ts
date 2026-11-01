import { NextResponse } from 'next/server'

import type { CurrencyRoute } from '@/lib/currencies'
import { getCurrencies } from '@/lib/payload'

/**
 * The active currencies and their countries, for `src/proxy.ts` to pick a visitor's currency
 * without a database connection of its own. Static, and refreshed when a currency changes.
 */
export const revalidate = 300

export async function GET() {
  const currencies: CurrencyRoute[] = (await getCurrencies()).map(({ id, code, countries }) => ({
    id,
    code,
    countries,
  }))
  return NextResponse.json({ currencies })
}
