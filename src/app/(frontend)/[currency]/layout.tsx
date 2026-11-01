import { notFound } from 'next/navigation'
import React from 'react'

import { CurrencyProvider } from '@/components/CurrencyProvider'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { getCurrencies, getSignupCountries } from '@/lib/payload'

/**
 * Every public page is rendered once per currency. `src/proxy.ts` rewrites each request to its
 * currency (`/pricing` → `/aud/pricing`), so URLs stay clean and pages stay static. Currencies
 * come from the CMS, so one turned on after the build renders on its first visit.
 */
export async function generateStaticParams() {
  return (await getCurrencies()).map((currency) => ({ currency: currency.id }))
}

export default async function CurrencyLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ currency: string }>
}) {
  const [{ currency: id }, currencies, signupCountries] = await Promise.all([
    params,
    getCurrencies(),
    getSignupCountries(),
  ])
  const currency = currencies.find((c) => c.id === id)
  if (!currency) notFound()

  return (
    <CurrencyProvider
      currency={currency}
      currencies={currencies}
      signupCountries={signupCountries}
    >
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </CurrencyProvider>
  )
}
