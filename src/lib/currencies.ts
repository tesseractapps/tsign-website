/**
 * Currencies: the site shows and charges prices in the visitor's currency. They live in the CMS
 * (`currencies` collection); this file holds the shape the site works with, pure helpers, and the
 * defaults used by the seed and as a fallback when the CMS can't be reached.
 *
 * USD is the base: every plan has USD prices, and every Stripe Price is created in USD with a
 * `currency_options` amount for each other currency.
 *
 * The `countries` collection is the single source of truth for who sees and pays what: each row
 * is a country, its currency and an active switch. An active country is offered in the checkout
 * form, its visitors see its currency, and it's billed in that currency. Countries without an
 * active row see USD and can't sign up. A row can only be turned on once every plan has prices in
 * its currency.
 *
 * Imported by the Payload config and client components, so keep it free of React and server-only code.
 */

export const BASE_CURRENCY = 'USD'

/**
 * Currencies the CMS can add: the ones Stripe can charge in. Stored as a database enum, so
 * adding one needs a migration (`npm run migrate:create`).
 */
const currencyCodes = (
  'AED AFN ALL AMD AOA ARS AUD AWG AZN BAM BBD BDT BGN BIF BMD BND BOB BRL BSD BWP BYN BZD CAD ' +
  'CDF CHF CLP CNY COP CRC CVE CZK DJF DKK DOP DZD EGP ETB EUR FJD FKP GBP GEL GIP GMD GNF GTQ ' +
  'GYD HKD HNL HTG HUF IDR ILS INR ISK JMD JPY KES KGS KHR KMF KRW KYD KZT LAK LBP LKR LRD LSL ' +
  'MAD MDL MGA MKD MMK MNT MOP MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD PAB PEN PGK PHP ' +
  'PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SEK SGD SHP SLE SOS SRD SZL THB TJS TOP TRY TTD ' +
  'TWD TZS UAH UGX USD UYU UZS VND VUV WST XAF XCD XOF XPF YER ZAR ZMW'
).split(' ')

export type Currency = {
  /** ISO code, e.g. `AUD`. */
  code: string
  /** Lowercase code: the internal URL segment (`/aud/pricing`) and the cookie value. */
  id: string
  /** The CMS document ID, which plan prices refer to. 0 for the built-in defaults. */
  docId: number
  /** BCP 47 locale for number and date formatting. */
  locale: string
  /** Whether prices include sales tax (GST/VAT). Mirrors Stripe `tax_behavior`. */
  taxInclusive: boolean
  /** Shown under prices. */
  taxNote: string
  /** The active countries (ISO 3166-1 alpha-2) that use this currency, from the `countries` collection. */
  countries: string[]
}

/** The bit of each currency the proxy needs to pick one for a visitor. */
export type CurrencyRoute = Pick<Currency, 'id' | 'code' | 'countries'>

/** A currency as stored in the CMS (the generated `Currency` type, loosely). */
type CurrencyDoc = {
  id: number
  code: string
  locale: string
  taxInclusive?: boolean | null
  taxNote?: string | null
}

export const toCurrency = (doc: CurrencyDoc, countries: string[]): Currency => ({
  code: doc.code,
  id: doc.code.toLowerCase(),
  docId: doc.id,
  locale: doc.locale,
  taxInclusive: Boolean(doc.taxInclusive),
  taxNote: doc.taxNote || `Prices in ${doc.code}.`,
  countries,
})

/** A row of the `countries` collection, with its currency as a code. */
export type CountryRow = { country: string; currency: string; active: boolean }

/**
 * The currencies the site offers: every currency an active country uses, plus USD (for everyone
 * else), each with its active countries. A country whose currency isn't priced on every plan is
 * shown and billed in USD, so a page never mixes currencies. Keeps the order of `currencies`.
 */
export function liveCurrencies<T extends { code: string }>(
  currencies: T[],
  rows: CountryRow[],
  /** Whether every plan has prices in a currency. A country whose currency isn't counts as USD. */
  priced: (code: string) => boolean = () => true,
): (T & { countries: string[] })[] {
  const active = rows
    .filter((row) => row.active)
    .map((row) => ({ ...row, currency: priced(row.currency) ? row.currency : BASE_CURRENCY }))
  return currencies
    .map((currency) => ({
      ...currency,
      countries: active.filter((row) => row.currency === currency.code).map((row) => row.country),
    }))
    .filter((currency) => currency.countries.length > 0 || currency.code === BASE_CURRENCY)
}

const seed = (code: string, rest: Omit<Currency, 'code' | 'id' | 'docId' | 'countries'>) => ({
  ...rest,
  code,
  id: code.toLowerCase(),
  docId: 0,
})

/**
 * The launch currencies: seed data. EUR is set up for later; no country uses it yet.
 */
export const currencySeeds = [
  seed('USD', {
    locale: 'en-US',
    taxInclusive: false,
    taxNote: 'Prices in USD. Sales tax may be added at checkout.',
  }),
  seed('AUD', {
    locale: 'en-AU',
    taxInclusive: true,
    taxNote: 'Prices in AUD, including GST.',
  }),
  seed('INR', {
    locale: 'en-IN',
    taxInclusive: true,
    taxNote: 'Prices in INR, including GST.',
  }),
  seed('CAD', {
    locale: 'en-CA',
    taxInclusive: false,
    taxNote: 'Prices in CAD. GST/HST may be added at checkout.',
  }),
  seed('SGD', {
    locale: 'en-SG',
    taxInclusive: true,
    taxNote: 'Prices in SGD, including GST.',
  }),
  seed('EUR', {
    locale: 'en-IE',
    taxInclusive: true,
    taxNote: 'Prices in EUR, including VAT.',
  }),
]

/**
 * The launch countries: seed data.
 */
export const countrySeeds: CountryRow[] = [
  { country: 'AU', currency: 'AUD', active: true },
  { country: 'US', currency: 'USD', active: true },
  { country: 'IN', currency: 'INR', active: true },
  { country: 'CA', currency: 'CAD', active: true },
  { country: 'SG', currency: 'SGD', active: true },
]

/** The launch currencies the launch countries use: what the site uses if the CMS has none. */
export const defaultCurrencies: Currency[] = liveCurrencies(currencySeeds, countrySeeds)

/** Countries that can sign up at launch: what the site uses if the CMS has none. */
export const defaultSignupCountries = countrySeeds
  .filter((row) => row.active)
  .map((row) => row.country)

/** USD, the currency for countries without an active row. */
export const baseCurrency = <T extends Pick<Currency, 'code'>>(currencies: T[]): T =>
  currencies.find((c) => c.code === BASE_CURRENCY) ??
  currencies[0] ??
  (defaultCurrencies[0] as unknown as T)

/** The currency whose countries include `country`, else USD. */
export function currencyForCountry<T extends Pick<Currency, 'code' | 'countries'>>(
  currencies: T[],
  country?: string | null,
): T {
  const code = country?.toUpperCase()
  return (code && currencies.find((c) => c.countries.includes(code))) || baseCurrency(currencies)
}

const currencyNames = new Intl.DisplayNames(['en'], { type: 'currency' })

/** "Australian dollar". */
export const currencyName = (code: string) => currencyNames.of(code) ?? code

/** Every currency the CMS can use, for select fields: "INR – Indian Rupee". */
export const currencyOptions = currencyCodes.map((code) => ({
  value: code,
  label: `${code} – ${currencyName(code)}`,
}))

