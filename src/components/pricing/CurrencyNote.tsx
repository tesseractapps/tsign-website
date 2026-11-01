'use client'

import { Globe } from 'lucide-react'

import { useCurrency } from '@/components/CurrencyProvider'
import { currencyName } from '@/lib/currencies'

/**
 * "Showing prices in Indian Rupee." The currency comes from the visitor's region (`proxy.ts`), and
 * checkout bills the currency of the country in the form.
 */
export function CurrencyNote() {
  const currency = useCurrency()

  return (
    <p className="mt-4 inline-flex items-center gap-2 text-sm text-white/70">
      <Globe className="size-4" aria-hidden />
      {`Showing prices in ${currencyName(currency.code)}.`}
    </p>
  )
}
