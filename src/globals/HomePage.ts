import type { GlobalConfig } from 'payload'

import { homeLayoutField } from '../blocks'
import { revalidate } from '../lib/revalidate'

/** The home page, built from blocks like product and industry pages, plus home-only blocks. */
export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home page',
  admin: { group: 'Site' },
  access: { read: () => true },
  // Header, footer and home content appear on every page.
  hooks: { afterChange: [() => revalidate('/', '/sitemap.xml')] },
  fields: [homeLayoutField],
}
