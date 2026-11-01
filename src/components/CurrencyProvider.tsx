'use client'

import { createContext, useContext } from 'react'

import { defaultCurrencies, defaultSignupCountries, type Currency } from '@/lib/currencies'

type CurrencyContextValue = {
  currency: Currency
  currencies: Currency[]
  /** The only countries that can buy: the active rows of Billing → Countries. */
  signupCountries: string[]
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: defaultCurrencies[0],
  currencies: defaultCurrencies,
  signupCountries: defaultSignupCountries,
})

/** The visitor's currency, every active currency (the checkout form bills by country) and the sign-up countries. */
export function CurrencyProvider({
  children,
  ...value
}: CurrencyContextValue & { children: React.ReactNode }) {
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
}

export const useCurrency = () => useContext(CurrencyContext).currency

export const useCurrencies = () => useContext(CurrencyContext).currencies

export const useSignupCountries = () => useContext(CurrencyContext).signupCountries
