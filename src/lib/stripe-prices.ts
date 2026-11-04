/**
 * Keeps each plan's Stripe Prices in step with its CMS prices. Used by the Plans `beforeChange`
 * hook (so saving a plan in the admin is enough) and by `npm run stripe:setup`.
 *
 * Each plan has a monthly and a yearly Price in USD (the base currency), with a `currency_options`
 * entry for every other currency the plan has prices in. Each amount is set in the CMS, never
 * converted. Each currency's tax setting (inclusive or exclusive) comes from its CMS record.
 * Prices are matched by lookup key, and a new one is only created when an amount, currency or tax
 * setting changed (Stripe prices are immutable).
 *
 * Runs inside Payload hooks, which also run in scripts, so no `server-only` imports here.
 */
import { APIError, type PayloadRequest } from 'payload'
import Stripe from 'stripe'

import type { Currency, Plan } from '../payload-types'
import { BASE_CURRENCY } from './currencies'
import { currencyIdOf, toMinorUnits, type Interval } from './pricing'

let client: Stripe | null = null

/** Null when STRIPE_SECRET_KEY isn't set, so content work doesn't need Stripe keys. */
export function stripeFromEnv(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return null
  client ??= new Stripe(key, { appInfo: { name: 'tsign-website' } })
  return client
}

type TaxBehavior = 'inclusive' | 'exclusive'
type Wanted = {
  currency: string
  unit_amount: number
  tax_behavior: TaxBehavior
  currency_options: Record<string, { unit_amount: number; tax_behavior: TaxBehavior }>
}

export type PricedPlan = Pick<Plan, 'name' | 'monthlyPrice' | 'yearlyPrice' | 'currencyPrices'> &
  Partial<Pick<Plan, 'id' | 'tagline'>>

type CurrencyInfo = Pick<Currency, 'id' | 'code' | 'taxInclusive'>

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '_')
/** Monthly price, or the yearly price per month × 12, in minor units. */
const billedAmount = (perMonth: number, interval: Interval, currency: string) =>
  toMinorUnits(interval === 'year' ? perMonth * 12 : perMonth, currency)

/** Whether a currency's prices include tax, from its CMS record (exclusive if it has none). */
export function taxBehavior(code: string, currencies: CurrencyInfo[]): TaxBehavior {
  return currencies.find((c) => c.code === code)?.taxInclusive ? 'inclusive' : 'exclusive'
}

/** The USD base price plus one currency option per other currency the plan has prices in. */
function wantedPrice(plan: PricedPlan, currencies: CurrencyInfo[], interval: Interval): Wanted {
  const wanted: Wanted = {
    currency: BASE_CURRENCY.toLowerCase(),
    unit_amount: billedAmount(
      interval === 'month' ? plan.monthlyPrice : plan.yearlyPrice,
      interval,
      BASE_CURRENCY,
    ),
    tax_behavior: taxBehavior(BASE_CURRENCY, currencies),
    currency_options: {},
  }
  for (const row of plan.currencyPrices ?? []) {
    // A currency no active country uses is left out of Stripe until one does again.
    if (row.active === false) continue
    const currency = currencies.find((c) => c.id === currencyIdOf(row.currency))
    const amount = interval === 'month' ? row.monthly : row.yearly
    if (!currency || currency.code === BASE_CURRENCY || typeof amount !== 'number') continue
    wanted.currency_options[currency.code.toLowerCase()] = {
      unit_amount: billedAmount(amount, interval, currency.code),
      tax_behavior: taxBehavior(currency.code, currencies),
    }
  }
  return wanted
}

/**
 * A plan has at most one row per currency, and USD is the base fields rather than a row. Returns a
 * message, or null. (A currency some plan has no price in is shown and billed in USD instead.)
 */
export function priceConflict(
  plan: Pick<PricedPlan, 'currencyPrices'>,
  currencies: CurrencyInfo[],
): string | null {
  const codes = (plan.currencyPrices ?? []).map(
    (row) => currencies.find((c) => c.id === currencyIdOf(row.currency))?.code,
  )
  if (codes.includes(BASE_CURRENCY)) {
    return 'USD is the base price: set it in the USD fields above, not as a currency row.'
  }
  const repeated = codes.find((c, i) => c && codes.indexOf(c) !== i)
  if (repeated) return `${repeated} has more than one row. Each currency can only have one.`
  return null
}

function matches(price: Stripe.Price, wanted: Wanted) {
  if (price.currency !== wanted.currency || price.unit_amount !== wanted.unit_amount) return false
  if (price.tax_behavior !== wanted.tax_behavior) return false
  const existing = Object.entries(price.currency_options ?? {}).filter(
    ([cur]) => cur !== price.currency,
  )
  if (existing.length !== Object.keys(wanted.currency_options).length) return false
  return existing.every(([cur, opt]) => {
    const want = wanted.currency_options[cur]
    return want && opt.unit_amount === want.unit_amount && opt.tax_behavior === want.tax_behavior
  })
}

const intervals: Interval[] = ['month', 'year']
const lookupKeysFor = (name: string) =>
  intervals.map((interval) => `tsign_${slug(name)}_${interval}`)

/** The Prices (active or archived) holding the lookup keys of these plan names, with their product. */
async function pricesByName(stripe: Stripe, names: string[]) {
  const lookupKeys = [...new Set(names.flatMap(lookupKeysFor))]
  const { data } = await stripe.prices.list({
    lookup_keys: lookupKeys,
    limit: 20,
    expand: ['data.currency_options', 'data.product'],
  })
  return data
}

const productOf = (price: Stripe.Price) =>
  typeof price.product === 'object' && !('deleted' in price.product && price.product.deleted)
    ? (price.product as Stripe.Product)
    : null

/**
 * Finds or creates the plan's monthly and yearly Prices, and returns their IDs. Reactivates the
 * plan's product and prices if they were archived, and keeps the product's name in step. After a
 * rename (`previousName`), the old name's prices are archived, so nothing is left on sale.
 */
export async function syncPlanPrices(
  stripe: Stripe,
  plan: PricedPlan,
  currencies: CurrencyInfo[],
  previousName?: string | null,
): Promise<Record<Interval, string>> {
  const priceIds: Record<Interval, string> = { month: '', year: '' }
  const lookupKeys = lookupKeysFor(plan.name)
  const oldKeys = previousName && previousName !== plan.name ? lookupKeysFor(previousName) : []
  const existing = await pricesByName(stripe, [
    plan.name,
    ...(oldKeys.length ? [previousName!] : []),
  ])
  const metadata: Record<string, string> = plan.id ? { payloadPlanId: String(plan.id) } : {}

  // Prefer the product of the current name's prices, then the old name's.
  const product =
    existing
      .filter((p) => lookupKeys.includes(p.lookup_key ?? ''))
      .map(productOf)
      .find(Boolean) ?? existing.map(productOf).find(Boolean)
  let productId = product?.id
  if (product) {
    const name = `T sign ${plan.name}`
    const changes: Stripe.ProductUpdateParams = {}
    if (!product.active) changes.active = true
    if (product.name !== name) changes.name = name
    if (plan.tagline && product.description !== plan.tagline) changes.description = plan.tagline
    if (Object.keys(changes).length) await stripe.products.update(product.id, changes)
  }

  for (const [i, interval] of intervals.entries()) {
    const wanted = wantedPrice(plan, currencies, interval)
    const lookupKey = lookupKeys[i]!
    const match = existing.find((p) => p.lookup_key === lookupKey)
    if (match && matches(match, wanted)) {
      if (!match.active) await stripe.prices.update(match.id, { active: true })
      priceIds[interval] = match.id
    } else {
      if (!productId) {
        const created = await stripe.products.create({
          name: `T sign ${plan.name}`,
          description: plan.tagline || undefined,
          metadata,
        })
        productId = created.id
      }
      const price = await stripe.prices.create({
        product: productId,
        currency: wanted.currency,
        unit_amount: wanted.unit_amount,
        tax_behavior: wanted.tax_behavior,
        currency_options: wanted.currency_options,
        recurring: { interval },
        lookup_key: lookupKey,
        // Moves the lookup key off the old price whose amounts changed.
        transfer_lookup_key: true,
        metadata,
      })
      // Existing subscribers stay on the old price; it just can't be used for new checkouts.
      if (match?.active) await stripe.prices.update(match.id, { active: false })
      priceIds[interval] = price.id
    }
    // Renamed: the old name's price comes off sale (its subscribers keep it).
    const old = oldKeys[i] && existing.find((p) => p.lookup_key === oldKeys[i])
    if (old && old.active && old.id !== priceIds[interval]) {
      await stripe.prices.update(old.id, { active: false })
    }
  }
  return priceIds
}

/**
 * Takes a plan off sale in Stripe, for a plan switched off or deleted in the CMS: archives its
 * Prices and its product. Stripe can't delete a product that has prices, nor delete prices, so
 * archiving is as far as it goes. Existing subscriptions carry on; renewals still work.
 */
export async function archivePlan(stripe: Stripe, name: string) {
  const prices = await pricesByName(stripe, [name])
  for (const price of prices) {
    if (price.active) await stripe.prices.update(price.id, { active: false })
  }
  const products = new Map(prices.map((p) => [productOf(p)?.id, productOf(p)]))
  for (const product of products.values()) {
    if (product?.active) await stripe.products.update(product.id, { active: false })
  }
}

export const loadCurrencies = async (
  req: Pick<PayloadRequest, 'payload'> & Partial<PayloadRequest>,
) =>
  (
    await req.payload.find({
      collection: 'currencies',
      depth: 0,
      limit: 200,
      pagination: false,
      req,
    })
  ).docs

/** The CMS IDs of the currencies an active country uses (Billing → Countries). */
export async function activeCurrencyIds(req: PayloadRequest) {
  const { docs } = await req.payload.find({
    collection: 'countries',
    where: { active: { equals: true } },
    depth: 0,
    limit: 300,
    pagination: false,
    req,
  })
  return new Set(docs.map((row) => currencyIdOf(row.currency)))
}

/** The currencies (other than USD) active countries use, with the countries using each. */
export async function activeCountryCurrencies(req: PayloadRequest) {
  const { docs } = await req.payload.find({
    collection: 'countries',
    where: { active: { equals: true } },
    depth: 1,
    limit: 300,
    pagination: false,
    req,
  })
  const names = new Intl.DisplayNames(['en'], { type: 'region' })
  const byId = new Map<number, { code: string; countries: string[] }>()
  for (const row of docs) {
    const currency = typeof row.currency === 'object' ? row.currency : null
    if (!currency || currency.code === BASE_CURRENCY) continue
    const entry = byId.get(currency.id) ?? { code: currency.code, countries: [] }
    entry.countries.push(names.of(row.country) ?? row.country)
    byId.set(currency.id, entry)
  }
  return byId
}

const list = (items: string[]) =>
  items.length <= 2 ? items.join(' and ') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

/**
 * An active plan needs a price in the currency of every active country (Billing → Countries).
 * Returns the message to show, or null.
 */
export async function missingCountryPrices(
  plan: Pick<PricedPlan, 'currencyPrices'>,
  req: PayloadRequest,
): Promise<string | null> {
  const needed = await activeCountryCurrencies(req)
  const have = new Set((plan.currencyPrices ?? []).map((row) => currencyIdOf(row.currency)))
  const missing = [...needed.entries()].filter(([id]) => !have.has(id)).map(([, c]) => c)
  if (!missing.length) return null
  const rows = missing.map((c) => `${c.code} (${list(c.countries)})`)
  return `Add a price in ${list(rows)}. An active plan needs a price in the currency of every active country.`
}

/**
 * Re-saves every plan, so its hook marks each price row active or not and syncs Stripe. Called
 * when a country changes, and after a currency's tax setting changes.
 */
export async function resyncAllPlans(req: PayloadRequest) {
  const { docs } = await req.payload.find({ collection: 'plans', depth: 0, limit: 100, req })
  for (const plan of docs) {
    await req.payload.update({
      collection: 'plans',
      id: plan.id,
      data: { currencyPrices: plan.currencyPrices },
      req,
    })
  }
}

/**
 * For the Plans hook: checks the prices, syncs Stripe and returns the Price IDs to store. Null
 * when Stripe isn't configured (the IDs are left as they are).
 */
export async function pricesForSave(
  plan: PricedPlan,
  req: PayloadRequest,
  previousName?: string | null,
) {
  const currencies = await loadCurrencies(req)
  const conflict = priceConflict(plan, currencies)
  if (conflict) throw new APIError(conflict, 400, null, true)

  const stripe = stripeFromEnv()
  if (!stripe) {
    req.payload.logger.warn('STRIPE_SECRET_KEY is not set, so Stripe prices were not updated.')
    return null
  }
  try {
    return await syncPlanPrices(stripe, plan, currencies, previousName)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new APIError(`Stripe couldn't update this plan's prices: ${message}`, 502, null, true)
  }
}

/** For the Plans hooks: archives the plan in Stripe when it's switched off or deleted. */
export async function archiveForSave(name: string, req: PayloadRequest) {
  const stripe = stripeFromEnv()
  if (!stripe) {
    req.payload.logger.warn('STRIPE_SECRET_KEY is not set, so the plan was not archived in Stripe.')
    return
  }
  try {
    await archivePlan(stripe, name)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new APIError(`Stripe couldn't archive this plan: ${message}`, 502, null, true)
  }
}
