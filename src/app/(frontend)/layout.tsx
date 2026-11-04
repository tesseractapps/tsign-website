import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import React from 'react'

import { Analytics } from '@/components/Analytics'
import { gaMeasurementId } from '@/lib/analytics'
import { mediaSrc } from '@/lib/media'
import { getSeo } from '@/lib/payload'
import { ogImageUrl } from '@/lib/seo'
import { site } from '@/lib/site'

import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

/** Google Analytics, with consent where the visitor's country needs it. Public site only. */
const gaId = gaMeasurementId()

/** Site-wide defaults from the SEO global. Pages override them through `pageMetadata` (lib/seo.ts). */
export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeo()
  const name = seo.siteName ?? site.name
  const title = seo.defaultTitle ?? name
  const description = seo.defaultDescription ?? site.description
  const image = mediaSrc(typeof seo.defaultImage === 'object' ? seo.defaultImage : null) ?? ogImageUrl(title)
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${name}` },
    description,
    openGraph: { type: 'website', siteName: name, title, description, images: [image] },
    twitter: { card: 'summary_large_image', ...(seo.twitterHandle && { site: seo.twitterHandle }) },
    icons: { icon: '/assets/favicon.png', apple: '/assets/logo-mark.png' },
    ...(seo.allowIndexing === false && { robots: { index: false, follow: false } }),
  }
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <div id="top-sentinel" aria-hidden className="absolute top-0 h-px w-px" />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-navy focus:shadow-float"
        >
          Skip to content
        </a>
        {children}
        {gaId && <Analytics gaId={gaId} />}
      </body>
    </html>
  )
}
