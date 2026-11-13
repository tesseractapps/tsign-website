import type { GlobalConfig } from 'payload'

import { hiddenFromBillingTesters, siteEditors } from '../access'
import { hiddenField } from '../fields/hidden'
import { linkFields } from '../fields/link'
import { revalidate } from '../lib/revalidate'

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: { group: 'Site', hidden: hiddenFromBillingTesters },
  access: { read: () => true, update: siteEditors },
  // Header, footer and home content appear on every page.
  hooks: { afterChange: [() => revalidate('/')] },
  fields: [
    { name: 'tagline', type: 'textarea' },
    {
      name: 'columns',
      type: 'array',
      maxRows: 4,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'links', type: 'array', fields: linkFields },
        hiddenField('Keep this column and its links but leave them off the site.'),
      ],
    },
    {
      name: 'socials',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              type: 'select',
              required: true,
              options: ['linkedin', 'x', 'youtube', 'facebook', 'instagram'],
            },
            { name: 'url', type: 'text', required: true },
          ],
        },
        hiddenField('Keep this profile but leave it off the site.'),
      ],
    },
  ],
}
