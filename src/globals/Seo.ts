import { MetaDescriptionField, MetaImageField, MetaTitleField } from '@payloadcms/plugin-seo/fields'
import type { Field, GlobalConfig } from 'payload'

import { adminsField, hiddenFromBillingTesters, siteEditors } from '../access'
import { revalidate } from '../lib/revalidate'

/** Meta for a page that's built in code (no collection document to hold it). */
const pageMeta = (name: string, label: string): Field => ({
  name,
  type: 'group',
  label,
  fields: [
    MetaTitleField({ hasGenerateFn: false }),
    MetaDescriptionField({ hasGenerateFn: false }),
    MetaImageField({ relationTo: 'media', hasGenerateFn: false }),
  ],
})

/**
 * Site-wide SEO: defaults, organisation details for structured data, and meta for the pages that
 * aren't CMS documents. Product pages, industries, legal pages and the home page carry their own `meta` fields
 * (added by @payloadcms/plugin-seo). Empty fields fall back to `defaultSeo` in `lib/defaults.ts`.
 */
export const Seo: GlobalConfig = {
  slug: 'seo',
  label: 'SEO',
  admin: { group: 'Site', hidden: hiddenFromBillingTesters },
  access: { read: () => true, update: siteEditors },
  hooks: { afterChange: [() => revalidate('/', '/sitemap.xml', '/robots.txt')] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Defaults',
          fields: [
            {
              name: 'allowIndexing',
              type: 'checkbox',
              defaultValue: true,
              label: 'Allow search engines to index the site',
              // One click hides the whole site from Google, so editors can't change it.
              access: { update: adminsField },
              admin: { description: 'Turn off on staging or preview deployments.' },
            },
            {
              name: 'siteName',
              type: 'text',
              admin: { description: 'Appended to page titles: “Pricing | T sign”.' },
            },
            {
              name: 'defaultTitle',
              type: 'text',
              admin: {
                description: 'Full title for pages without their own, including the home page.',
              },
            },
            {
              name: 'defaultDescription',
              type: 'textarea',
              admin: {
                description: 'Used when a page has no description. Aim for 100–160 characters.',
              },
            },
            {
              name: 'defaultImage',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'Social sharing image (1200×630) for pages without one. Leave empty to use the generated branded image.',
              },
            },
            { name: 'twitterHandle', type: 'text', admin: { description: 'For example @tsign.' } },
          ],
        },
        {
          label: 'Organisation',
          description:
            'Used in structured data (JSON-LD). Social profiles come from the Footer’s social links.',
          fields: [
            { name: 'legalName', type: 'text' },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Square, at least 112×112.' },
            },
            { name: 'contactEmail', type: 'email' },
          ],
        },
        {
          label: 'Pages',
          description: 'Meta for pages built in code. Supports the {country} and {law} tokens.',
          fields: [
            pageMeta('pricing', 'Pricing'),
            pageMeta('contact', 'Contact'),
            pageMeta('industries', 'Industries'),
            pageMeta('startTrial', 'Start Free Trial'),
            pageMeta('blog', 'Blog'),
          ],
        },
      ],
    },
  ],
}
