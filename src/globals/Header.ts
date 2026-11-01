import type { GlobalConfig } from 'payload'

import { hiddenFromBillingTesters, siteEditors } from '../access'
import { linkFields } from '../fields/link'
import { revalidate } from '../lib/revalidate'

export const Header: GlobalConfig = {
  slug: 'header',
  admin: { group: 'Site', hidden: hiddenFromBillingTesters },
  access: { read: () => true, update: siteEditors },
  // Header, footer and home content appear on every page.
  hooks: { afterChange: [() => revalidate('/')] },
  fields: [
    {
      name: 'navLinks',
      type: 'array',
      maxRows: 6,
      fields: linkFields,
    },
  ],
}
