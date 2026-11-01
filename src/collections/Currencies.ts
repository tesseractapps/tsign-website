import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'

import { anyone, billing } from '../access'
import { BASE_CURRENCY, currencyName, currencyOptions } from '../lib/currencies'
import { currencyIdOf } from '../lib/pricing'
import { revalidate, revalidateCurrencies } from '../lib/revalidate'
import { resyncAllPlans } from '../lib/stripe-prices'

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

/**
 * Names the currency on save with the countries using it, e.g. "USD – US Dollar (Singapore,
 * United States)", so the plans' price rows say who each currency is for. Countries re-save their
 * currencies when they change.
 */
const nameCurrency: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const code = data.code ?? originalDoc?.code
  const { docs } = originalDoc?.id
    ? await req.payload.find({
        collection: 'countries',
        where: { currency: { equals: originalDoc.id } },
        depth: 0,
        limit: 300,
        pagination: false,
        req,
      })
    : { docs: [] }
  const countries = docs.map((row) => regionNames.of(row.country) ?? row.country).sort()
  const users = countries.length > 3 ? `${countries.slice(0, 3).join(', ')} +${countries.length - 3}` : countries.join(', ')
  return {
    ...data,
    // Filled in when left empty, e.g. for a currency created from a country's currency picker.
    taxNote: data.taxNote || originalDoc?.taxNote || `Prices in ${code}. Tax may be added at checkout.`,
    name: `${code} – ${currencyName(code)}${users ? ` (${users})` : ''}`,
  }
}

/**
 * Currency settings: how each currency looks and is taxed. Plans set a price per currency (Plans →
 * Prices in other currencies). Which countries see and pay in a currency is set in Billing →
 * Countries, which also creates a currency here when a country first uses it.
 */
export const Currencies: CollectionConfig = {
  slug: 'currencies',
  labels: { singular: 'Currency', plural: 'Currency settings' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'taxInclusive', 'order'],
    group: 'Billing',
    description:
      'How each currency is shown and taxed. Countries pick from this list, or add to it from their currency picker (Billing → Countries).',
  },
  access: {
    read: anyone,
    create: billing,
    update: billing,
    // USD can't be deleted (checked in beforeDelete).
    delete: billing,
  },
  defaultSort: 'order',
  hooks: {
    beforeChange: [nameCurrency],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        // The tax setting is part of every plan's Stripe price for this currency.
        if (operation === 'update' && doc.taxInclusive !== previousDoc.taxInclusive) {
          await resyncAllPlans(req)
        }
        revalidateCurrencies()
        revalidate('/', '/sitemap.xml')
      },
    ],
    beforeDelete: [
      // Drop this currency's prices from every plan (which re-syncs their Stripe prices).
      async ({ id, req }) => {
        const currency = await req.payload.findByID({ collection: 'currencies', id, depth: 0, req })
        if (currency.code === BASE_CURRENCY) {
          throw new APIError('USD is the base currency and can’t be deleted.', 400, null, true)
        }
        const { docs: countries } = await req.payload.find({
          collection: 'countries',
          where: { currency: { equals: id } },
          depth: 0,
          limit: 50,
          req,
        })
        if (countries.length) {
          throw new APIError(
            `${countries.map((c) => c.name).join(', ')} ${countries.length === 1 ? 'uses' : 'use'} ${currency.code}. Give ${countries.length === 1 ? 'it' : 'them'} another currency or delete ${countries.length === 1 ? 'it' : 'them'} first (Billing → Countries).`,
            400,
            null,
            true,
          )
        }
        const { docs: plans } = await req.payload.find({
          collection: 'plans',
          where: { 'currencyPrices.currency': { equals: id } },
          depth: 0,
          limit: 100,
          req,
        })
        for (const plan of plans) {
          await req.payload.update({
            collection: 'plans',
            id: plan.id,
            data: {
              currencyPrices: (plan.currencyPrices ?? []).filter(
                (row) => currencyIdOf(row.currency) !== id,
              ),
            },
            req,
          })
        }
      },
    ],
    afterDelete: [
      () => {
        revalidateCurrencies()
        revalidate('/', '/sitemap.xml')
      },
    ],
  },
  fields: [
    // Set from the code on save, e.g. "AUD – Australian dollar".
    { name: 'name', type: 'text', admin: { hidden: true } },
    {
      type: 'row',
      fields: [
        {
          name: 'code',
          type: 'select',
          required: true,
          unique: true,
          options: currencyOptions,
          // Plans' Stripe prices, internal URLs and visitors' cookies use it.
          access: { update: () => false },
          admin: { description: 'Can’t be changed later.' },
        },
        {
          name: 'locale',
          type: 'text',
          required: true,
          defaultValue: 'en-US',
          label: 'Number format',
          admin: { description: 'A locale, e.g. en-IN shows ₹1,199.' },
          validate: (value: unknown) => {
            try {
              return typeof value === 'string' &&
                Intl.NumberFormat.supportedLocalesOf(value).length > 0
                ? true
                : 'Enter a locale such as en-US.'
            } catch {
              return 'Enter a locale such as en-US.'
            }
          },
        },
      ],
    },
    {
      name: 'taxInclusive',
      type: 'checkbox',
      defaultValue: false,
      label: 'Prices include sales tax (GST/VAT)',
      admin: { description: 'Changing it creates new Stripe prices for every plan.' },
    },
    {
      name: 'taxNote',
      type: 'text',
      admin: {
        description:
          'Shown under prices, e.g. "Prices in AUD, including GST." Left empty, it says the price may have tax added.',
      },
    },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
