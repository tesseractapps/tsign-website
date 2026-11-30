import type { MetadataRoute } from 'next'

import {
  getHomePage,
  getIndustries,
  getPages,
  getPlans,
  getPosts,
  getProductPages,
  getSeo,
} from '@/lib/payload'
import { site } from '@/lib/site'

export const revalidate = 3600

const latest = (...dates: (string | null | undefined)[]) =>
  dates.filter(Boolean).sort().at(-1) ?? undefined

/** Public pages, with last-modified dates from the CMS. Skips hidden (draft) pages and anything marked "Hide from search engines". */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seo, home, plans, pages, products, industries, posts] = await Promise.all([
    getSeo(),
    getHomePage(),
    getPlans(),
    getPages(),
    getProductPages(),
    getIndustries(),
    getPosts(),
  ])
  if (seo.allowIndexing === false) return []

  const visibleProducts = products.filter((page) => page.slug && !page.meta?.noindex)
  const visibleIndustries = industries.filter((industry) => industry.slug && !industry.meta?.noindex)
  const url = (path: string) => `${site.url}${path}`

  return [
    ...(home.meta?.noindex
      ? []
      : [{ url: url(''), lastModified: latest(home.updatedAt, seo.updatedAt), changeFrequency: 'weekly' as const, priority: 1 }]),
    ...visibleProducts.map((page) => ({
      url: url(`/${page.slug}`),
      lastModified: page.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    {
      url: url('/industries'),
      lastModified: latest(seo.updatedAt, ...visibleIndustries.map((i) => i.updatedAt)),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    ...visibleIndustries.map((industry) => ({
      url: url(`/industries/${industry.slug}`),
      lastModified: industry.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    { url: url('/start-free-trial'), lastModified: latest(seo.updatedAt, ...plans.map((p) => p.updatedAt)), changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: url('/pricing'), lastModified: latest(seo.updatedAt, ...plans.map((p) => p.updatedAt)), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: url('/contact'), lastModified: seo.updatedAt ?? undefined, changeFrequency: 'monthly' as const, priority: 0.5 },
    // The blog exists once a post is shown.
    ...(posts.length
      ? [{ url: url('/blog'), lastModified: latest(seo.updatedAt, ...posts.map((p) => p.updatedAt)), changeFrequency: 'weekly' as const, priority: 0.6 }]
      : []),
    ...posts
      .filter((post) => post.slug && !post.meta?.noindex)
      .map((post) => ({ url: url(`/blog/${post.slug}`), lastModified: post.updatedAt, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...pages
      .filter((page) => page.slug && !page.meta?.noindex)
      .map((page) => ({ url: url(`/${page.slug}`), lastModified: page.updatedAt, changeFrequency: 'yearly' as const, priority: 0.2 })),
  ]
}
