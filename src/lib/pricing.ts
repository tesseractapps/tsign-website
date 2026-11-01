import type { Plan } from '@/payload-types'

import { BASE_CURRENCY, type Currency } from './currencies'

export type Interval = 'month' | 'year'

type PlanPrice = {
  /** Price per month for the chosen billing interval. */
  amount: number
  currency: string
  locale: string
  /**
   * False when the plan has no prices in the visitor's currency, so USD is shown instead. That
   * only happens if a currency is set up inconsistently: an active currency is priced on every
   * plan. Either way, checkout charges exactly this.
   */
  local: boolean
}

export type PricedPlan = Pick<Plan, 'monthlyPrice' | 'yearlyPrice' | 'currencyPrices'>

/** The currency document ID a price row points at, whether or not it's populated. */
export const currencyIdOf = (currency: number | { id: number } | null | undefined) =>
  typeof currency === 'object' && currency ? currency.id : currency

/**
 * Whether every plan has an active price in this currency (by CMS document ID). USD always has one:
 * it's the plans' base price.
 */
export function pricedOnEveryPlan(
  plans: Pick<Plan, 'currencyPrices'>[],
  currency: { id: number; code: string },
) {
  if (currency.code === BASE_CURRENCY) return true
  return plans.every((plan) =>
    plan.currencyPrices?.some(
      (row) => row.active !== false && currencyIdOf(row.currency) === currency.id,
    ),
  )
}

/** A plan's price in the visitor's currency, or in USD if the plan has none in it. */
export function planPrice(
  plan: PricedPlan,
  currency: Pick<Currency, 'code' | 'docId' | 'locale'>,
  interval: Interval,
): PlanPrice {
  const row =
    currency.code === BASE_CURRENCY
      ? undefined
      : plan.currencyPrices?.find((r) => currencyIdOf(r.currency) === currency.docId)
  const amount = interval === 'month' ? row?.monthly : row?.yearly

  if (typeof amount === 'number') {
    return { amount, currency: currency.code, locale: currency.locale, local: true }
  }
  return {
    amount: interval === 'month' ? plan.monthlyPrice : plan.yearlyPrice,
    currency: BASE_CURRENCY,
    locale: currency.locale,
    local: currency.code === BASE_CURRENCY,
  }
}

/**
 * Unambiguous symbols for a worldwide audience: several currencies use "$", so the dollar
 * currencies always carry their prefix regardless of the visitor's locale.
 */
const currencySymbols: Record<string, string> = {
  AUD: 'A$',
  USD: 'US$',
  CAD: 'CA$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  SGD: 'S$',
  NZD: 'NZ$',
  HKD: 'HK$',
  MXN: 'MX$',
  TWD: 'NT$',
  CNY: 'CN¥',
  JPY: 'JP¥',
}

/** Narrow symbols shared by several currencies: those show their ISO code instead ("FJD 25"). */
const sharedSymbols = ['$', 'kr', '¥', 'Rs', '₨']

/** Locale-aware digits and grouping (₹1,199 vs €1.199) with our fixed currency symbol. */
export function formatMoney(amount: number, currency: string, locale: string) {
  const parts = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).formatToParts(amount)
  const narrow = parts.find((part) => part.type === 'currency')?.value ?? ''
  const symbol =
    currencySymbols[currency] ?? (sharedSymbols.includes(narrow) ? `${currency}\u00a0` : undefined)
  return parts
    .map((part) => (part.type === 'currency' && symbol ? symbol : part.value))
    .join('')
    .trim()
}

/** The symbol prices use for a currency ("A$", "₹"), or the code where the symbol is ambiguous. */
function currencySymbol(currency: string) {
  if (currencySymbols[currency]) return currencySymbols[currency]
  const narrow =
    new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' })
      .formatToParts(0)
      .find((part) => part.type === 'currency')?.value ?? currency
  return sharedSymbols.includes(narrow) || narrow === currency ? currency : narrow
}

export const formatPlanPrice = ({
  amount,
  currency,
  locale,
}: Pick<PlanPrice, 'amount' | 'currency' | 'locale'>) => formatMoney(amount, currency, locale)

/** The note shown beside prices: the currency's tax note, or a USD one if USD was shown instead. */
export function priceNote(currency: Pick<Currency, 'taxNote'>, local: boolean) {
  if (local) return currency.taxNote
  return 'Prices in USD. Sales tax or VAT may be added at checkout.'
}

export type TeamSizeRange = { min: number; max: number }

/** The allowed team size for a per-user plan, or null when the plan always bills one user. */
export function teamSizeRange(
  plan: Pick<Plan, 'perUser' | 'minUsers' | 'maxUsers'>,
): TeamSizeRange | null {
  if (!plan.perUser) return null
  const min = Math.max(1, plan.minUsers ?? 2)
  return { min, max: Math.max(min, plan.maxUsers ?? 500) }
}

/** A whole number of users within the plan's range, or null. */
export function parseTeamSize(value: unknown, range: TeamSizeRange): number | null {
  const size = typeof value === 'number' ? value : Number(String(value ?? '').trim())
  return Number.isInteger(size) && size >= range.min && size <= range.max ? size : null
}

export const teamSizeError = (range: TeamSizeRange) =>
  `Enter a team size from ${range.min} to ${range.max}.`

/** Currencies Stripe charges in whole units, and those with three decimals (amounts must end in 0). */
const ZERO_DECIMAL = 'BIF CLP DJF GNF JPY KMF KRW MGA PYG RWF UGX VND VUV XAF XOF XPF'.split(' ')
const THREE_DECIMAL = 'BHD JOD KWD OMR TND'.split(' ')

/** Stripe amounts are in the currency's smallest unit (cents for most, whole yen, etc.). */
export function toMinorUnits(amount: number, currency: string) {
  const code = currency.toUpperCase()
  if (ZERO_DECIMAL.includes(code)) return Math.round(amount)
  if (THREE_DECIMAL.includes(code)) return Math.round(amount * 100) * 10
  return Math.round(amount * 100)
}

/** The reverse of `toMinorUnits`: a Stripe amount in the currency's normal units. */
export function fromMinorUnits(amount: number, currency: string) {
  const code = currency.toUpperCase()
  if (ZERO_DECIMAL.includes(code)) return amount
  if (THREE_DECIMAL.includes(code)) return amount / 1000
  return amount / 100
}

/** "A$ AUD", or just "CHF" when the symbol is the code. */
export function currencyLabel(code: string) {
  const symbol = currencySymbol(code)
  return symbol === code ? code : `${symbol} ${code}`
}

