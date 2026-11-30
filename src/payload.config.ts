import { postgresAdapter } from '@payloadcms/db-postgres'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { CheckoutRequests } from './collections/CheckoutRequests'
import { EmailChecks } from './collections/EmailChecks'
import { EmailTemplates } from './collections/EmailTemplates'
import { EmailVerifications } from './collections/EmailVerifications'
import { Industries } from './collections/Industries'
import { ContactSubmissions } from './collections/ContactSubmissions'
import { Customers } from './collections/Customers'
import { SalesforceLog } from './collections/SalesforceLog'
import { BillingEmailLog } from './collections/BillingEmailLog'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Plans } from './collections/Plans'
import { ProductPages } from './collections/ProductPages'
import { Countries } from './collections/Countries'
import { Currencies } from './collections/Currencies'
import { Users } from './collections/Users'
import { Footer } from './globals/Footer'
import { EmailSettings } from './globals/EmailSettings'
import { Header } from './globals/Header'
import { HomePage } from './globals/HomePage'
import { Seo } from './globals/Seo'
import { emailRelayAdapter, emailRelayReady } from './lib/email-relay-adapter'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Neon: the app uses the pooled connection (`-pooler` host). Schema migrations need the direct
 * one, so the migrate scripts set PAYLOAD_DB_DIRECT=true to switch to DATABASE_URL_UNPOOLED.
 */
const connectionString =
  (process.env.PAYLOAD_DB_DIRECT === 'true' && process.env.DATABASE_URL_UNPOOLED) ||
  process.env.DATABASE_URL ||
  ''

/**
 * Origins whose requests may use the admin's login cookie. Payload adds `serverURL` (SITE_URL)
 * itself; anything else is treated as logged out, so on Vercel, where SITE_URL can differ from the
 * address in the browser, saving and logging out fail. Vercel sets these hostnames automatically.
 */
const trustedOrigins = [
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_URL,
]
  .filter(Boolean)
  .map((host) => `https://${host}`)

export default buildConfig({
  serverURL: process.env.SITE_URL || '',
  csrf: trustedOrigins,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' · T sign CMS',
      icons: [{ rel: 'icon', type: 'image/png', url: '/assets/favicon.png' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/Graphics#Logo',
        Icon: '/components/admin/Graphics#Icon',
      },
    },
  },
  collections: [ProductPages, Industries, Pages, Posts, Media, Plans, Countries, Currencies, Customers, CheckoutRequests, SalesforceLog, ContactSubmissions, EmailTemplates, BillingEmailLog, EmailVerifications, EmailChecks, Users],
  globals: [HomePage, Header, Footer, Seo, EmailSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString,
      // Allow for Neon's scale-to-zero cold start (a few hundred ms, more on the free tier).
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 30_000,
    },
    // No dev schema push: local dev and the Vercel preview share the dev database, and a push
    // leaves a "dev" marker that blocks the build's migrations. Schema changes always go through
    // `npm run migrate:create` + `npm run migrate`; `next start`/build apply committed migrations.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
    prodMigrations: migrations,
  }),
  // Every email goes through the TesseractApps email relay (EMAIL_RELAY_URL, EMAIL_RELAY_API_KEY and
  // a verified EMAIL_RELAY_FROM). Without those settings, Payload only logs emails to the console.
  ...(emailRelayReady() && { email: emailRelayAdapter() }),
  sharp,
  plugins: [
    // Adds a `meta` group (title, description, image, noindex) to CMS-driven pages. Site-wide
    // defaults and meta for code-built pages live in the SEO global.
    seoPlugin({
      collections: ['pages', 'product-pages', 'industries', 'posts'],
      globals: ['home-page'],
      uploadsCollection: 'media',
      interfaceName: 'Meta',
      generateTitle: ({ doc }) => {
        const d = doc as { title?: string; name?: string }
        return d.title ?? d.name ?? ''
      },
      generateDescription: ({ doc }) => {
        const d = doc as { excerpt?: string; summary?: string }
        return d.excerpt ?? d.summary ?? ''
      },
      fields: ({ defaultFields }) => [
        ...defaultFields,
        {
          name: 'noindex',
          type: 'checkbox',
          label: 'Hide from search engines',
          admin: { description: 'Adds noindex and removes the page from the sitemap.' },
        },
      ],
    }),
  ],
})
