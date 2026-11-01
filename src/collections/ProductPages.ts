import type { CollectionConfig } from 'payload'

import { developers, developersField, hiddenFromBillingTesters, shownOrAuthenticated, siteEditors } from '../access'
import { layoutField } from '../blocks'
import { pageHiddenField } from '../fields/hidden'
import { iconField } from '../fields/icon'
import { slugField } from '../fields/slug'
import { revalidate } from '../lib/revalidate'

/**
 * Core product pages (electronic signatures, workflows, tracking, audit trail), built from blocks.
 * Each one is served at `/{slug}` by a route in `app/(frontend)/[currency]/`, so a new document also
 * needs a route before it goes live.
 */
export const ProductPages: CollectionConfig = {
  slug: 'product-pages',
  labels: { singular: 'Product page', plural: 'Product pages' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'order', 'hidden', 'updatedAt'],
    group: 'Content',
    hidden: hiddenFromBillingTesters,
  },
  access: {
    read: shownOrAuthenticated,
    // Each product page needs its own route file, so only developers add or remove them.
    create: developers,
    update: siteEditors,
    delete: developers,
  },
  defaultSort: 'order',
  hooks: {
    // Titles appear in other pages' "related pages" sections, so refresh the whole site.
    afterChange: [() => revalidate('/', '/sitemap.xml')],
    afterDelete: [() => revalidate('/', '/sitemap.xml')],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'Short name, e.g. Audit Trail.' },
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      admin: {
        description:
          'One sentence. Used in links to this page and as the search description fallback.',
      },
    },
    layoutField,
    slugField('title', { update: developersField }),
    pageHiddenField,
    iconField({ admin: { position: 'sidebar' } }),
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
