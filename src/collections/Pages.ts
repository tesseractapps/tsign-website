import type { CollectionConfig } from 'payload'

import { admins, adminsField, authenticated, shownOrAuthenticated } from '../access'
import { pageHiddenField } from '../fields/hidden'
import { slugField } from '../fields/slug'
import { revalidate } from '../lib/revalidate'

/** Simple rich-text pages, used for legal content (terms, privacy). */
export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'hidden', 'updatedAt'],
    group: 'Content',
  },
  access: {
    read: shownOrAuthenticated,
    // Legal pages: editors edit the wording, admins add, remove or move them.
    create: admins,
    update: authenticated,
    delete: admins,
  },
  hooks: {
    // The footer links to these pages, and leaves out hidden ones, so refresh the whole site.
    afterChange: [() => revalidate('/', '/sitemap.xml')],
    afterDelete: [() => revalidate('/', '/sitemap.xml')],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'summary', type: 'textarea' },
    { name: 'content', type: 'richText' },
    slugField('title', { update: adminsField }),
    pageHiddenField,
  ],
}
