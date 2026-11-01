import type { MetadataRoute } from 'next'

import { getSeo } from '@/lib/payload'
import { site } from '@/lib/site'

export const revalidate = 3600

/** Blocks everything when "Allow search engines to index the site" is off in the SEO global. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeo()
  if (seo.allowIndexing === false) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/checkout'] },
    sitemap: `${site.url}/sitemap.xml`,
  }
}
