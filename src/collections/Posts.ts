import { EXPERIMENTAL_TableFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'

import {
  admins,
  adminsField,
  hiddenFromBillingTesters,
  shownOrAuthenticated,
  siteEditors,
} from '../access'
import { pageHiddenField } from '../fields/hidden'
import { slugField } from '../fields/slug'
import { revalidate } from '../lib/revalidate'

/** Blog articles at /blog/{slug}, listed newest first on /blog. */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Blog post', plural: 'Blog posts' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', 'hidden', 'updatedAt'],
    group: 'Content',
    hidden: hiddenFromBillingTesters,
  },
  access: {
    read: shownOrAuthenticated,
    create: siteEditors,
    update: siteEditors,
    delete: admins,
  },
  defaultSort: '-publishedAt',
  hooks: {
    beforeChange: [
      // The publish date is set the first time a post is shown, unless an editor already set one.
      ({ data }) => {
        if (data && !data.hidden && !data.publishedAt) data.publishedAt = new Date().toISOString()
        return data
      },
    ],
    // The header and footer link to /blog only while a post is shown, so refresh the whole site.
    afterChange: [() => revalidate('/', '/sitemap.xml')],
    afterDelete: [() => revalidate('/', '/sitemap.xml')],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      admin: {
        description: 'One or two sentences for the blog cards, and the search description fallback.',
      },
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Shown above the article, on its blog card and when the post is shared. 1200 × 630 works best.',
      },
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [...defaultFeatures, EXPERIMENTAL_TableFeature()],
      }),
      admin: {
        description:
          'Each Heading 2 starts a section and appears in "On this page". Use Heading 3 inside a section. Add a table with "/table" and make its first row the header row (cell menu → Toggle row header).',
      },
    },
    slugField('title', { update: adminsField }),
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Publish date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' },
        description: 'Shown on the post. Set automatically the first time the post is shown.',
      },
    },
    pageHiddenField,
  ],
}
