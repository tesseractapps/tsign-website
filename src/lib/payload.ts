import 'server-only'

import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type { Footer, Header, HomePage, Seo } from '@/payload-types'

import { defaultFooter, defaultHeader, defaultHomePage, defaultSeo } from './defaults'
import {
  baseCurrency,
  defaultCurrencies,
  defaultSignupCountries,
  liveCurrencies,
  toCurrency,
  type CountryRow,
  type Currency,
} from './currencies'
import { pricedOnEveryPlan } from './pricing'

export const getPayloadClient = () => getPayload({ config })

const isEmpty = (value: unknown) =>
  value == null ||
  value === '' ||
  (Array.isArray(value) && value.length === 0) ||
  (typeof value === 'object' && !Array.isArray(value) && Object.values(value).every(isEmpty))

/** Use the CMS value for each top-level field, falling back to the default when it's empty. */
function withDefaults<T extends object>(doc: T, defaults: Partial<T>): T {
  const merged = { ...doc }
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    if (isEmpty(merged[key])) merged[key] = defaults[key] as T[keyof T]
  }
  return merged
}

export const getHomePage = cache(async (): Promise<HomePage> => {
  const payload = await getPayloadClient()
  const doc = await payload.findGlobal({ slug: 'home-page' })
  return withDefaults(doc, defaultHomePage)
})

export const getHeader = cache(async (): Promise<Header> => {
  const payload = await getPayloadClient()
  return withDefaults(await payload.findGlobal({ slug: 'header' }), defaultHeader)
})

export const getFooter = cache(async (): Promise<Footer> => {
  const payload = await getPayloadClient()
  return withDefaults(await payload.findGlobal({ slug: 'footer' }), defaultFooter)
})

/** The `countries` rows, with each currency as a code. Empty when none are set up. */
const getCountryRows = cache(async (): Promise<CountryRow[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'countries',
    depth: 1,
    limit: 300,
    pagination: false,
  })
  return docs.flatMap((doc) =>
    typeof doc.currency === 'object' && doc.currency
      ? [{ country: doc.country, currency: doc.currency.code, active: Boolean(doc.active) }]
      : [],
  )
})

/**
 * The currencies the site offers, in display order: each one an active country uses, plus USD.
 * Falls back to the built-in defaults if the CMS has no currencies or countries yet.
 */
export const getCurrencies = cache(async (): Promise<Currency[]> => {
  const payload = await getPayloadClient()
  const [{ docs }, rows, plans] = await Promise.all([
    payload.find({
      collection: 'currencies',
      sort: 'order',
      depth: 0,
      limit: 200,
      pagination: false,
    }),
    getCountryRows(),
    getPlans(),
  ])
  if (!docs.length || !rows.length) return defaultCurrencies
  // A country whose currency some plan has no active price in is shown and billed in USD.
  const priced = new Set(
    docs.filter((doc) => pricedOnEveryPlan(plans, doc)).map((doc) => doc.code as string),
  )
  return liveCurrencies(
    docs.map((doc) => toCurrency(doc, [])),
    rows,
    (code) => priced.has(code),
  )
})

/** The offered currency with this id (`aud`) or code (`AUD`), or USD. */
async function getCurrency(id: unknown): Promise<Currency> {
  const currencies = await getCurrencies()
  const key = typeof id === 'string' ? id.toLowerCase() : ''
  return currencies.find((c) => c.id === key) ?? baseCurrency(currencies)
}

/** For pages under `app/(frontend)/[currency]`. */
export async function currencyFromParams(
  params: Promise<{ currency: string }>,
): Promise<Currency> {
  return getCurrency((await params).currency)
}

/** The only countries that can buy: the active rows of Billing → Countries. */
export const getSignupCountries = cache(async (): Promise<string[]> => {
  const rows = await getCountryRows()
  if (!rows.length) return defaultSignupCountries
  return rows.filter((row) => row.active).map((row) => row.country)
})

export const getPlans = cache(async () => {
  const payload = await getPayloadClient()
  // Plans switched off in the CMS aren't on the site.
  const { docs } = await payload.find({
    collection: 'plans',
    where: { active: { not_equals: false } },
    sort: 'order',
    limit: 10,
  })
  return docs
})

/** Pages, product pages and industries not hidden (draft). */
const shown: Where = { hidden: { not_equals: true } }

export const getPageBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug }, ...shown },
    limit: 1,
  })
  return docs[0] ?? null
})

export const getSeo = cache(async (): Promise<Seo> => {
  const payload = await getPayloadClient()
  const seo = withDefaults(await payload.findGlobal({ slug: 'seo', depth: 1 }), defaultSeo)
  // Page groups can be partly filled in, so fall back field by field.
  for (const key of ['pricing', 'contact', 'industries', 'startTrial'] as const) {
    seo[key] = withDefaults(seo[key] ?? {}, defaultSeo[key] ?? {})
  }
  return seo
})

/** Legal and other `pages` documents, for the sitemap. */
export const getPages = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'pages', where: shown, limit: 100, depth: 0 })
  return docs
})

export const getProductPage = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'product-pages',
    where: { slug: { equals: slug }, ...shown },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
})

/** Product pages without their layouts: enough for links, the footer and the sitemap. */
export const getProductPages = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'product-pages',
    where: shown,
    sort: 'order',
    limit: 50,
    depth: 0,
    select: { title: true, slug: true, summary: true, icon: true, meta: true, updatedAt: true },
  })
  return docs
})

export const getIndustry = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'industries',
    where: { slug: { equals: slug }, ...shown },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
})

/** Industries without their layouts: enough for the menu, the hub page and the sitemap. */
export const getIndustries = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'industries',
    where: shown,
    sort: 'order',
    limit: 100,
    depth: 0,
    select: {
      name: true,
      slug: true,
      summary: true,
      icon: true,
      featured: true,
      meta: true,
      updatedAt: true,
    },
  })
  return docs
})

/**
 * Paths of hidden (draft) pages, product pages and industries, so menus can leave out links to them.
 */
/** A shown blog post, with its cover image. */
export const getPost = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug }, ...shown },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
})

/** Shown blog posts, newest first. */
export const getPosts = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: shown,
    sort: '-publishedAt',
    limit: 200,
    depth: 1,
  })
  return docs
})

export const getHiddenPaths = cache(async (): Promise<Set<string>> => {
  const payload = await getPayloadClient()
  const hidden: Where = { hidden: { equals: true } }
  const [pages, products, industries, posts] = await Promise.all(
    (['pages', 'product-pages', 'industries', 'posts'] as const).map((collection) =>
      payload.find({
        collection,
        where: hidden,
        limit: 200,
        depth: 0,
        pagination: false,
        select: { slug: true },
      }),
    ),
  )
  return new Set([
    ...pages.docs.map((doc) => `/${doc.slug}`),
    ...products.docs.map((doc) => `/${doc.slug}`),
    ...industries.docs.map((doc) => `/industries/${doc.slug}`),
    ...posts.docs.map((doc) => `/blog/${doc.slug}`),
    // The blog itself is hidden until a post is shown.
    ...((await getPosts()).length ? [] : ['/blog']),
  ])
})

/** Whether a menu link goes to a hidden page (ignoring any `#section` or `?query`). */
export const linksToHidden = (href: string, hiddenPaths: Set<string>) =>
  hiddenPaths.has(href.split(/[?#]/)[0].replace(/\/$/, '') || '/')
