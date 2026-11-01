import type { CollectionConfig } from 'payload'

import { admins, anyone, hiddenFromBillingTesters, siteEditors } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Content',
    hidden: hiddenFromBillingTesters,
  },
  access: {
    read: anyone,
    create: siteEditors,
    update: siteEditors,
    // Deleting a file breaks every page that uses it.
    delete: admins,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  // Uploads are stored on local disk in ./assets (no cloud storage for the POC).
  upload: {
    staticDir: 'assets',
    mimeTypes: ['image/*', 'application/pdf'],
  },
}
