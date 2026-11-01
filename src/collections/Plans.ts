import { APIError, type CollectionConfig, type Where } from 'payload'

import { anyone, authenticated, billing, billingField, developersField } from '../access'
import { BASE_CURRENCY } from '../lib/currencies'
import { currencyIdOf } from '../lib/pricing'
import { revalidate } from '../lib/revalidate'
import {
  activeCountryCurrencies,
  activeCurrencyIds,
  archiveForSave,
  missingCountryPrices,
  pricesForSave,
  type PricedPlan,
} from '../lib/stripe-prices'

export const Plans: CollectionConfig = {
  slug: 'plans',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'active', 'monthlyPrice', 'yearlyPrice', 'order'],
    group: 'Billing',
  },
  access: {
    read: anyone,
    // Plans are tied to Stripe prices. Editors can change the wording (name, tagline, features).
    create: billing,
    update: authenticated,
    delete: billing,
  },
  defaultSort: 'order',
  hooks: {
    beforeChange: [
      // Creates any Stripe prices the plan's amounts or currencies need, and stores their IDs.
      async ({ data, originalDoc, req, context }) => {
        // Each price row is active while an active country uses its currency (Billing → Countries).
        const rows = data.currencyPrices ?? originalDoc?.currencyPrices
        if (Array.isArray(rows)) {
          const active = await activeCurrencyIds(req)
          data.currencyPrices = rows.map((row: { currency: number | { id: number } }) => ({
            ...row,
            active: active.has(currencyIdOf(row.currency)),
          }))
        }
        const plan = { ...originalDoc, ...data } as PricedPlan & { active?: boolean | null }
        const active = plan.active !== false
        // An active plan is priced in every active country's currency, so nobody falls back to USD.
        if (active) {
          const missing = await missingCountryPrices(plan, req)
          if (missing) throw new APIError(missing, 400, null, true)
        }
        // `npm run stripe:setup` syncs first and then saves the IDs.
        if (context.skipStripeSync) return data
        if (!active) {
          // Switched off: off sale in Stripe. Its price IDs stay, for switching it back on.
          if (originalDoc?.active !== false)
            await archiveForSave(originalDoc?.name ?? plan.name, req)
          return data
        }
        const ids = await pricesForSave(plan, req, originalDoc?.name)
        if (!ids) return data
        return { ...data, stripeMonthlyPriceId: ids.month, stripeYearlyPriceId: ids.year }
      },
    ],
    // Deleting a plan takes it off sale in Stripe first. Stripe can't delete a product that has
    // prices, so its product and prices are archived; existing subscriptions carry on.
    beforeDelete: [
      async ({ id, req }) => {
        const plan = await req.payload.findByID({
          collection: 'plans',
          id,
          depth: 0,
          disableErrors: true,
          req,
        })
        if (plan) await archiveForSave(plan.name, req)
      },
    ],
    afterChange: [() => revalidate('/', '/pricing', '/sitemap.xml')],
    afterDelete: [() => revalidate('/', '/pricing')],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      access: { update: billingField },
      admin: {
        position: 'sidebar',
        description:
          'Off: hidden from the site, can’t be bought, and archived in Stripe. Existing subscribers keep their plan. Turn it back on to sell it again.',
      },
    },
    { name: 'tagline', type: 'text' },
    {
      type: 'row',
      fields: [
        {
          name: 'monthlyPrice',
          label: 'USD monthly billing',
          access: { update: billingField },
          type: 'number',
          required: true,
          min: 0,
          admin: {
            description:
              'USD per month, billed monthly. The base price, for visitors in countries no other currency lists.',
          },
        },
        {
          name: 'yearlyPrice',
          label: 'USD yearly billing (per month)',
          access: { update: billingField },
          type: 'number',
          required: true,
          min: 0,
          admin: { description: 'USD per month, billed yearly (charged × 12).' },
        },
      ],
    },
    {
      name: 'currencyPrices',
      label: 'Prices in other currencies',
      type: 'array',
      access: { update: billingField },
      labels: { singular: 'Currency price', plural: 'Currency prices' },
      admin: {
        description:
          'Prices per month in each currency your countries use (Billing → Countries), set by you and never converted. An active plan needs a price in the currency of every active country. Saving updates Stripe.',
        initCollapsed: false,
      },
      // A new plan starts with a row for each active country's currency, ready for its amounts.
      defaultValue: async ({ req }: { req: Parameters<typeof activeCountryCurrencies>[0] }) =>
        [...(await activeCountryCurrencies(req)).keys()].map((currency) => ({ currency })),
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'currency',
              type: 'relationship',
              relationTo: 'currencies',
              required: true,
              // Only currencies a country uses (Billing → Countries), plus the row's own. USD is the
              // base price (the fields above), so it isn't a row option.
              filterOptions: async ({ req, siblingData }): Promise<Where> => {
                const { docs } = await req.payload.find({
                  collection: 'countries',
                  depth: 0,
                  limit: 300,
                  pagination: false,
                  req,
                })
                const current = currencyIdOf(
                  (siblingData as { currency?: number | { id: number } })?.currency,
                )
                const used = docs
                  .map((row) => currencyIdOf(row.currency))
                  .filter(Boolean) as number[]
                return {
                  and: [
                    { code: { not_equals: BASE_CURRENCY } },
                    { id: { in: [...new Set([...used, ...(current ? [current] : [])])] } },
                  ],
                }
              },
            },
            { name: 'monthly', type: 'number', min: 0, required: true, label: 'Monthly billing' },
            {
              name: 'yearly',
              type: 'number',
              min: 0,
              required: true,
              label: 'Yearly billing (per month)',
            },
          ],
        },
        {
          name: 'active',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            readOnly: true,
            description:
              'Set for you: on while an active country uses this currency (Billing → Countries). Off prices aren’t shown or charged.',
          },
        },
      ],
    },
    {
      name: 'perUser',
      access: { update: billingField },
      type: 'checkbox',
      defaultValue: false,
      label: 'Priced per user',
      admin: {
        description:
          'Checkout asks for a team size and bills that many users. Leave off for single-user plans.',
      },
    },
    {
      type: 'row',
      admin: { condition: (_, siblingData) => Boolean(siblingData?.perUser) },
      fields: [
        {
          name: 'minUsers',
          type: 'number',
          access: { update: billingField },
          defaultValue: 2,
          min: 1,
          label: 'Minimum team size',
        },
        {
          name: 'maxUsers',
          type: 'number',
          access: { update: billingField },
          defaultValue: 500,
          min: 1,
          label: 'Maximum team size',
        },
      ],
    },
    {
      name: 'features',
      type: 'array',
      fields: [{ name: 'feature', type: 'text', required: true }],
    },
    {
      name: 'highlighted',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Show as "Most popular".' },
    },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    {
      name: 'trialDays',
      access: { update: billingField },
      type: 'number',
      defaultValue: 7,
      admin: { position: 'sidebar' },
    },
    {
      type: 'collapsible',
      label: 'Stripe',
      fields: [
        {
          name: 'stripeMonthlyPriceId',
          access: { update: developersField },
          type: 'text',
          admin: {
            description:
              'Stripe Price ID for monthly billing, set automatically when the plan is saved. Holds every currency.',
          },
        },
        {
          name: 'stripeYearlyPriceId',
          access: { update: developersField },
          type: 'text',
          admin: {
            description:
              'Stripe Price ID for yearly billing, set automatically when the plan is saved.',
          },
        },
      ],
    },
  ],
}
