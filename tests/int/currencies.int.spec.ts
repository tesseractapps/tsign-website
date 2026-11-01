import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

import {
  countrySeeds,
  currencyForCountry,
  currencySeeds,
  liveCurrencies,
  type Currency,
} from '@/lib/currencies'
import {
  currencyLabel,
  formatMoney,
  formatPlanPrice,
  fromMinorUnits,
  planPrice,
  priceNote,
  pricedOnEveryPlan,
  toMinorUnits,
} from '@/lib/pricing'
import { priceConflict, taxBehavior } from '@/lib/stripe-prices'
import { detectCurrency } from '@/proxy'

// The launch currencies as if stored in the CMS, with document IDs from 1, and the launch countries.
const all = currencySeeds.map((c, i) => ({ ...c, docId: i + 1, countries: [] as string[] }))
const c = (code: string) => all.find((currency) => currency.code === code)! as Currency
const active = liveCurrencies(all, countrySeeds)

type TestPlan = Parameters<typeof planPrice>[0]
const plan = {
  monthlyPrice: 15,
  yearlyPrice: 12,
  currencyPrices: [
    { currency: c('AUD').docId, monthly: 22, yearly: 18 },
    // Populated, as when plans are read with depth.
    { currency: { id: c('INR').docId }, monthly: 1199, yearly: 999 },
  ],
} as unknown as TestPlan

const request = (headers: Record<string, string>) =>
  new NextRequest('https://tsign.example/pricing', { headers })

describe('currencies', () => {
  it('offers the currencies active countries use, plus USD', () => {
    expect(active.map((currency) => currency.code)).toEqual(['USD', 'AUD', 'INR', 'CAD', 'SGD'])
    expect(active.find((currency) => currency.code === 'USD')?.countries).toEqual(['US'])
    // An inactive country neither shows its currency nor gets it.
    const rows = [...countrySeeds, { country: 'IE', currency: 'EUR', active: false }]
    expect(liveCurrencies(all, rows).map((currency) => currency.code)).not.toContain('EUR')
    expect(currencyForCountry(liveCurrencies(all, rows), 'IE').code).toBe('USD')
  })

  it('shows and bills a country in USD until every plan has an active price in its currency', () => {
    const plans = [
      { currencyPrices: [{ currency: c('INR').docId, monthly: 1, yearly: 1 }] },
      { currencyPrices: [{ currency: c('INR').docId, monthly: 1, yearly: 1, active: false }] },
    ] as unknown as Parameters<typeof pricedOnEveryPlan>[0]
    const doc = (code: string) => ({ id: c(code).docId, code })
    expect(pricedOnEveryPlan(plans, doc('USD'))).toBe(true)
    // The second plan's INR price is off, and neither has AUD.
    expect(pricedOnEveryPlan(plans, doc('INR'))).toBe(false)
    expect(pricedOnEveryPlan(plans.slice(0, 1), doc('INR'))).toBe(true)
    expect(pricedOnEveryPlan(plans, doc('AUD'))).toBe(false)

    const offered = liveCurrencies(all, countrySeeds, (code) => code !== 'INR')
    expect(offered.map((currency) => currency.code)).not.toContain('INR')
    expect(currencyForCountry(offered, 'IN').code).toBe('USD')
  })

  it('maps active countries to their currency, and everyone else to USD', () => {
    expect(currencyForCountry(active, 'AU').code).toBe('AUD')
    expect(currencyForCountry(active, 'in').code).toBe('INR')
    expect(currencyForCountry(active, 'BR').code).toBe('USD')
    expect(currencyForCountry(active, null).code).toBe('USD')
    expect(currencyForCountry(active, 'SG').code).toBe('SGD')
  })

  it('detects the currency from the region only: geo headers, then Accept-Language', () => {
    // A currency saved by the old picker is ignored: the region always decides.
    expect(
      detectCurrency(
        request({ cookie: 'tsign_currency=inr', 'x-vercel-ip-country': 'US' }),
        active,
      ),
    ).toBe('usd')
    expect(detectCurrency(request({ 'cloudfront-viewer-country': 'AU' }), active)).toBe('aud')
    expect(detectCurrency(request({ 'accept-language': 'en-CA,en;q=0.9' }), active)).toBe('cad')
    expect(detectCurrency(request({ 'accept-language': 'fr' }), active)).toBe('usd')
  })

  it('shows USD to a country whose currency has been turned off', () => {
    const withoutInr = active.filter((currency) => currency.code !== 'INR')
    expect(detectCurrency(request({ 'x-vercel-ip-country': 'IN' }), withoutInr)).toBe('usd')
  })

  it('prices plans in the visitor’s currency', () => {
    expect(planPrice(plan, c('USD'), 'year')).toMatchObject({
      amount: 12,
      currency: 'USD',
      local: true,
    })
    expect(planPrice(plan, c('AUD'), 'month')).toMatchObject({
      amount: 22,
      currency: 'AUD',
      local: true,
    })
    expect(planPrice(plan, c('INR'), 'year')).toMatchObject({
      amount: 999,
      currency: 'INR',
      local: true,
    })
    // A currency the plan has no prices in (only possible if set up inconsistently) shows USD.
    expect(planPrice(plan, c('CAD'), 'month')).toMatchObject({
      amount: 15,
      currency: 'USD',
      local: false,
    })
  })

  it('formats prices for the currency’s locale', () => {
    expect(formatPlanPrice(planPrice(plan, c('INR'), 'month'))).toBe('₹1,199')
    expect(formatPlanPrice(planPrice(plan, c('AUD'), 'month'))).toBe('A$22')
    expect(formatPlanPrice(planPrice(plan, c('USD'), 'month'))).toBe('US$15')
    expect(formatMoney(39, 'CAD', 'en-CA')).toBe('CA$39')
    expect(formatMoney(22, 'EUR', 'en-IE')).toBe('€22')
    expect(formatMoney(19, 'GBP', 'en-GB')).toBe('£19')
    expect(formatMoney(13, 'SGD', 'en-SG')).toBe('S$13')
    expect(formatMoney(25, 'FJD', 'en-FJ')).toBe('FJD 25')
    expect(formatMoney(25, 'THB', 'en-US')).toBe('฿25')
  })

  it('labels currencies in the pickers', () => {
    expect(currencyLabel('AUD')).toBe('A$ AUD')
    expect(currencyLabel('INR')).toBe('₹ INR')
    expect(currencyLabel('CHF')).toBe('CHF')
    expect(currencyLabel('FJD')).toBe('FJD')
  })

  it('describes the currency actually shown', () => {
    expect(priceNote(c('AUD'), true)).toBe('Prices in AUD, including GST.')
    expect(priceNote(c('CAD'), false)).toBe(
      'Prices in USD. Sales tax or VAT may be added at checkout.',
    )
  })

  it('converts to and from Stripe minor units per currency', () => {
    expect(toMinorUnits(12.5, 'USD')).toBe(1250)
    expect(toMinorUnits(1500, 'JPY')).toBe(1500)
    expect(toMinorUnits(4.5, 'KWD')).toBe(4500)
    expect(fromMinorUnits(1250, 'USD')).toBe(12.5)
    expect(fromMinorUnits(1500, 'JPY')).toBe(1500)
    expect(fromMinorUnits(4500, 'KWD')).toBe(4.5)
  })
})

describe('Stripe price rules', () => {
  const docs = all.map(({ docId, code, taxInclusive }) => ({
    id: docId,
    code: code as 'USD',
    taxInclusive,
  }))
  const id = (code: string) => docs.find((d) => d.code === code)!.id
  const rows = (...codes: string[]) =>
    ({
      currencyPrices: codes.map((code) => ({ currency: id(code), monthly: 10, yearly: 8 })),
    }) as unknown as Parameters<typeof priceConflict>[0]

  it('allows one row per currency, never for USD, and doesn’t need every currency', () => {
    expect(priceConflict(rows('AUD', 'INR', 'CAD'), docs)).toBeNull()
    expect(priceConflict(rows('AUD'), docs)).toBeNull()
    expect(priceConflict(rows('AUD', 'AUD', 'INR', 'CAD'), docs)).toContain(
      'AUD has more than one row',
    )
    expect(priceConflict(rows('USD', 'AUD', 'INR', 'CAD'), docs)).toContain('USD is the base price')
  })

  it('takes each currency’s tax setting from its own record', () => {
    expect(taxBehavior('USD', docs)).toBe('exclusive')
    expect(taxBehavior('AUD', docs)).toBe('inclusive')
    expect(taxBehavior('CAD', docs)).toBe('exclusive')
    // Inactive currencies keep their setting, so prices are ready when they go live.
    expect(taxBehavior('EUR', docs)).toBe('inclusive')
    expect(taxBehavior('JPY', docs)).toBe('exclusive')
  })
})
