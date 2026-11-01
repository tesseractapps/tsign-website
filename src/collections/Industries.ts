import type { CollectionConfig } from 'payload'

import {
  admins,
  adminsField,
  hiddenFromBillingTesters,
  shownOrAuthenticated,
  siteEditors,
} from '../access'
import { layoutField } from '../blocks'
import { pageHiddenField } from '../fields/hidden'
import { iconField } from '../fields/icon'
import { slugField } from '../fields/slug'
import { revalidate } from '../lib/revalidate'

/** Industry landing pages at /industries/{slug}, built from blocks. Listed on /industries and in the header. */
export const Industries: CollectionConfig = {
  slug: 'industries',
  labels: { singular: 'Industry', plural: 'Industries' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order', 'featured', 'hidden', 'updatedAt'],
    group: 'Content',
    hidden: hiddenFromBillingTesters,
  },
  access: {
    read: shownOrAuthenticated,
    create: siteEditors,
    update: siteEditors,
    delete: admins,
  },
  defaultSort: 'order',
  hooks: {
    // Names appear in the header menu on every page.
    afterChange: [() => revalidate('/', '/sitemap.xml')],
    afterDelete: [() => revalidate('/', '/sitemap.xml')],
  },
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'e.g. Recruitment & HR' } },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      admin: {
        description: 'One sentence for the Industries page and search description fallback.',
      },
    },
    layoutField,
    slugField('name', { update: adminsField }),
    pageHiddenField,
    iconField({ admin: { position: 'sidebar' } }),
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Show in the home page industry showcase.' },
    },
  ],
}
