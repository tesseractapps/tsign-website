import { EXPERIMENTAL_TableFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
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
    {
      name: 'summary',
      type: 'textarea',
      admin: { description: 'One line for search results and link previews.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'effectiveDate',
          type: 'date',
          admin: {
            date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' },
            description: 'Shown under the title. Empty: the date of the last save.',
          },
        },
        {
          name: 'appliesTo',
          type: 'text',
          admin: { description: 'Shown under the title, e.g. "T sign and tsign.com".' },
        },
      ],
    },
    {
      name: 'details',
      type: 'array',
      labels: { singular: 'Detail', plural: 'Details' },
      admin: { description: 'Short facts above the introduction, e.g. Product: T sign.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'value', type: 'text', required: true },
          ],
        },
      ],
    },
    { name: 'intro', type: 'textarea', admin: { description: 'The opening paragraph.' } },
    {
      name: 'content',
      type: 'richText',
      // Legal pages also get tables (email templates, the other rich text, can't show them).
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [...defaultFeatures, EXPERIMENTAL_TableFeature()],
      }),
      admin: {
        description:
          'Each Heading 2 starts a numbered section and appears in "On this page" (don\'t type the number). A paragraph that starts with bold text ending in a colon ("Free trial:") is shown as a highlighted term. A quote is shown as a box, for contact details. Add a table with "/table" or the + menu, and make its first row the header row (cell menu → Toggle row header). Cell colours aren\'t shown on the site.',
      },
    },
    {
      name: 'asWritten',
      type: 'checkbox',
      label: 'Show as written',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'For documents published word for word: headings show exactly as typed (no added numbers) and the effective date line under the title is left out.',
      },
    },
    slugField('title', { update: adminsField }),
    pageHiddenField,
  ],
}
