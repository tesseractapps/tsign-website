import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionAfterDeleteHook,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
  type PayloadRequest,
} from 'payload'

import { anyone, billing } from '../access'
import { countryCodes } from '../lib/account-details'
import { BASE_CURRENCY } from '../lib/currencies'
import { currencyIdOf } from '../lib/pricing'
import { revalidate, revalidateCurrencies } from '../lib/revalidate'
import { resyncAllPlans } from '../lib/stripe-prices'

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' })
const countryName = (code: string) => countryNames.of(code) ?? code
const countryOptions = countryCodes
  .map((code) => ({ value: code, label: `${countryName(code)} (${code})` }))
  .sort((a, b) => a.label.localeCompare(b.label))

const checkCountry: CollectionBeforeChangeHook = async ({ data, originalDoc, req, operation }) => {
  const row = { ...originalDoc, ...data }
  const currencyId = currencyIdOf(row.currency)
  const currency = currencyId
    ? await req.payload.findByID({
        collection: 'currencies',
        id: currencyId,
        depth: 0,
        disableErrors: true,
        req,
      })
    : null
  if (!currency) throw new APIError('Choose a currency.', 400, null, true)

  // One row per country, with a readable message rather than the database's.
  const { docs: same } = await req.payload.find({
    collection: 'countries',
    where: {
      and: [
        { country: { equals: row.country } },
        ...(operation === 'update' ? [{ id: { not_equals: originalDoc?.id } }] : []),
      ],
    },
    depth: 0,
    limit: 1,
    req,
  })
  if (same.length) {
    throw new APIError(
      `${countryName(row.country)} is already listed. Edit that row instead.`,
      400,
      null,
      true,
    )
  }

  // An active country needs a price in its currency on every active plan, so nobody sees USD instead.
  if (row.active !== false && currency.code !== BASE_CURRENCY) {
    const { docs: plans } = await req.payload.find({
      collection: 'plans',
      where: { active: { not_equals: false } },
      depth: 0,
      limit: 100,
      pagination: false,
      req,
    })
    const unpriced = plans.filter(
      (plan) => !plan.currencyPrices?.some((price) => currencyIdOf(price.currency) === currency.id),
    )
    if (unpriced.length) {
      throw new APIError(
        `Add a price in ${currency.code} to ${unpriced.map((p) => p.name).join(', ')} (Billing → Plans) first, or save ${countryName(row.country)} switched off for now.`,
        400,
        null,
        true,
      )
    }
  }

  return { ...data, name: `${countryName(row.country)} · ${currency.code}` }
}

/** Re-saves currencies so their names list the countries using them. */
async function renameCurrencies(req: PayloadRequest, ids: unknown[]) {
  for (const id of new Set(ids.map((value) => currencyIdOf(value as number)).filter(Boolean))) {
    await req.payload
      .update({ collection: 'currencies', id: id as number, data: {}, req })
      .catch(() => undefined)
  }
}

const refreshSite = () => {
  revalidateCurrencies()
  revalidate('/', '/sitemap.xml')
}

/**
 * Turning a country on or off, or changing its currency, turns its currency's plan prices on or off
 * (the Plans hook works out which, and syncs Stripe).
 */
const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req, operation }) => {
  const before = currencyIdOf(previousDoc?.currency)
  const after = currencyIdOf(doc.currency)
  if (operation === 'create' || doc.active !== previousDoc?.active || before !== after) {
    await resyncAllPlans(req)
  }
  await renameCurrencies(req, [before, after])
  refreshSite()
}

/**
 * Deleting a country deletes its currency's prices from every plan, unless another country still
 * uses that currency (then they're just turned on or off to match).
 */
const afterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const currencyId = currencyIdOf(doc.currency)
  const { totalDocs: stillUsed } = await req.payload.count({
    collection: 'countries',
    where: { currency: { equals: currencyId } },
    req,
  })
  if (stillUsed) {
    await resyncAllPlans(req)
  } else {
    const { docs: plans } = await req.payload.find({
      collection: 'plans',
      where: { 'currencyPrices.currency': { equals: currencyId } },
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
            (price) => currencyIdOf(price.currency) !== currencyId,
          ),
        },
        req,
      })
    }
  }
  await renameCurrencies(req, [currencyId])
  refreshSite()
}

/**
 * The single source of truth for who sees and pays what. Each row is a country, its currency (from
 * Currency settings) and an active switch. An active country is offered in the checkout form and
 * billed in its currency, and its visitors see that currency. Countries without an active row see USD and can't sign up. A country can only be
 * switched on once every active plan has a price in its currency.
 */
export const Countries: CollectionConfig = {
  slug: 'countries',
  labels: { singular: 'Country', plural: 'Countries' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'currency', 'active', 'updatedAt'],
    group: 'Billing',
    description:
      'Active countries can sign up and are billed in their currency. A country can only be switched on once every active plan has a price in its currency. Turning a country off turns off its currency’s plan prices, and deleting it deletes them, unless another country uses that currency.',
  },
  access: {
    read: anyone,
    create: billing,
    update: billing,
    delete: billing,
  },
  defaultSort: 'name',
  hooks: {
    beforeChange: [checkCountry],
    afterChange: [afterChange],
    afterDelete: [afterDelete],
  },
  fields: [
    // Set on save, e.g. "India · INR".
    { name: 'name', type: 'text', admin: { hidden: true } },
    {
      // What turning this country off or deleting it will do to plan prices.
      name: 'priceNotice',
      type: 'ui',
      admin: { components: { Field: '/components/admin/CountryNotice#CountryNotice' } },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'country',
          type: 'select',
          required: true,
          unique: true,
          options: countryOptions,
        },
        {
          name: 'currency',
          type: 'relationship',
          relationTo: 'currencies',
          required: true,
          admin: {
            description:
              'From Currency settings. Use + to add one that isn’t there yet. Its plan prices go on and off with this country.',
          },
        },
      ],
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'On: listed in the checkout form and billed in its currency, and its currency’s plan prices are on. Needs a price in its currency on every active plan.',
      },
    },
  ],
}
