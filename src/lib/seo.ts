import 'server-only'

import type { Metadata } from 'next'

import type { Media, Meta } from '@/payload-types'

import type { Currency } from './currencies'
import { mediaSrc } from './media'
import { getFooter, getPlans, getSeo } from './payload'
import { planPrice } from './pricing'
import { site } from './site'

type Image = number | Media | null | undefined

const asMedia = (image: Image) => (image && typeof image === 'object' ? image : null)

/** Absolute URL for a site path or media URL, as crawlers and social platforms need. */
const absoluteUrl = (path: string) => (path.startsWith('http') ? path : `${site.url}${path}`)

/** The generated branded sharing image (`src/app/og/route.tsx`). */
export const ogImageUrl = (title: string) => `/og?title=${encodeURIComponent(title.slice(0, 120))}`

type PageSeo = {
  /** Public path without the currency segment, used for the canonical URL. */
  path: string
  currency: Currency
  /** CMS meta from @payloadcms/plugin-seo or the SEO global. Takes precedence when filled in. */
  meta?: Partial<Meta> | null
  /** Fallbacks from the page's own content (title, excerpt, cover image). */
  title?: string | null
  description?: string | null
  image?: Image
  /** Use `title` as the full title, without the "| T sign" suffix (the home page). */
  absoluteTitle?: boolean
  openGraph?:
    { type: 'website' } | { type: 'article'; publishedTime?: string; modifiedTime?: string }
}

/**
 * Builds page metadata with this precedence: CMS meta → the page's own content → SEO global
 * defaults → generated image. Sets the canonical URL and noindex from CMS settings.
 */
export async function pageMetadata({
  path,
  currency,
  meta,
  title,
  description,
  image,
  absoluteTitle,
  openGraph = { type: 'website' },
}: PageSeo): Promise<Metadata> {
  const seo = await getSeo()

  const metaTitle = meta?.title || undefined
  const pageTitle = title || undefined
  // A title that already names the brand ("T sign Pricing | …") is used as is, not suffixed again.
  const brand = seo.siteName ?? site.name
  const fullTitle =
    metaTitle ??
    (absoluteTitle || (pageTitle && brand && pageTitle.includes(brand)) ? pageTitle : undefined)
  const shownTitle =
    fullTitle ??
    (pageTitle ? `${pageTitle} | ${seo.siteName}` : (seo.defaultTitle ?? seo.siteName ?? site.name))
  const desc =
    (meta?.description || undefined) ??
    (description || undefined) ??
    (seo.defaultDescription || undefined) ??
    site.description

  const media = asMedia(meta?.image) ?? asMedia(image) ?? asMedia(seo.defaultImage)
  const src = mediaSrc(media)
  const images = src
    ? [
        {
          url: src,
          width: media?.width ?? undefined,
          height: media?.height ?? undefined,
          alt: media?.alt ?? shownTitle,
        },
      ]
    : [
        {
          url: ogImageUrl(fullTitle ?? pageTitle ?? shownTitle),
          width: 1200,
          height: 630,
          alt: shownTitle,
        },
      ]

  const noindex = Boolean(meta?.noindex) || seo.allowIndexing === false

  return {
    title: fullTitle ? { absolute: fullTitle } : (pageTitle ?? { absolute: shownTitle }),
    description: desc,
    alternates: { canonical: path || '/' },
    // A hidden page still passes link value; a hidden site (staging) doesn't.
    ...(noindex && { robots: { index: false, follow: seo.allowIndexing !== false } }),
    // Child openGraph replaces the parent's entirely, so repeat the site-wide fields here.
    openGraph: {
      ...openGraph,
      siteName: seo.siteName ?? site.name,
      title: shownTitle,
      description: desc,
      url: path || '/',
      locale: currency.locale.replace('-', '_'),
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: shownTitle,
      description: desc,
      images: images.map((i) => i.url),
      ...(seo.twitterHandle && { site: seo.twitterHandle }),
    },
  }
}

/** Organization and WebSite structured data, from the SEO global and the footer's social links. */
export async function organizationJsonLd() {
  const [seo, footer] = await Promise.all([getSeo(), getFooter()])
  const logo = mediaSrc(asMedia(seo.logo))
  const organization = {
    '@type': 'Organization',
    '@id': `${site.url}/#organization`,
    name: seo.siteName ?? site.name,
    ...(seo.legalName && { legalName: seo.legalName }),
    url: site.url,
    logo: absoluteUrl(logo ?? '/assets/logo-mark.png'),
    ...(seo.contactEmail && { email: seo.contactEmail }),
    sameAs: footer.socials?.map((s) => s.url).filter(Boolean) ?? [],
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        name: seo.siteName ?? site.name,
        url: site.url,
        publisher: { '@id': `${site.url}/#organization` },
      },
    ],
  }
}

export function faqJsonLd(items: { question: string; answer: string }[] | null | undefined) {
  if (!items?.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

/** BlogPosting structured data for an article at `path`, published by the organisation. */
export function blogPostingJsonLd(post: {
  path: string
  title: string
  description: string
  image?: string | null
  publishedAt?: string | null
  updatedAt: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url: absoluteUrl(post.path),
    mainEntityOfPage: absoluteUrl(post.path),
    ...(post.image && { image: absoluteUrl(post.image) }),
    ...(post.publishedAt && { datePublished: post.publishedAt }),
    dateModified: post.updatedAt,
    author: { '@id': `${site.url}/#organization` },
    publisher: { '@id': `${site.url}/#organization` },
  }
}

/** BreadcrumbList structured data, from the home page down to the current page. */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...trail].map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

/** SoftwareApplication structured data with each plan's monthly price in this currency. */
export async function productJsonLd(currency: Currency) {
  const [plans, seo] = await Promise.all([getPlans(), getSeo()])
  if (!plans.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: seo.siteName ?? site.name,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: site.url,
    offers: plans.map((plan) => {
      const price = planPrice(plan, currency, 'month')
      return {
        '@type': 'Offer',
        name: plan.name,
        price: price.amount,
        priceCurrency: price.currency,
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: price.amount,
          priceCurrency: price.currency,
          unitText: plan.perUser ? 'user per month' : 'month',
          billingDuration: 'P1M',
        },
        url: `${site.url}/pricing`,
      }
    }),
  }
}
