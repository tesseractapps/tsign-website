import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { RichText } from '@/components/RichText'
import { PageHero } from '@/components/ui/PageHero'
import { formatDate } from '@/lib/format'
import { getPageBySlug, currencyFromParams } from '@/lib/payload'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ currency: string }> }

/** A legal page from the Pages collection, served at `/{slug}` (e.g. /privacy, /terms). */
export function legalPage(slug: string) {
  async function generateMetadata({ params }: Props): Promise<Metadata> {
    const [page, currency] = await Promise.all([getPageBySlug(slug), currencyFromParams(params)])
    if (!page) return {}
    return pageMetadata({
      path: `/${slug}`,
      currency,
      meta: page.meta,
      title: page.title,
      description: page.summary,
    })
  }

  async function Page({ params }: Props) {
    const [page, currency] = await Promise.all([getPageBySlug(slug), currencyFromParams(params)])
    if (!page) notFound()

    return (
      <>
        <PageHero as="header" narrow label="Legal" title={page.title}>
          <p className="mt-5 text-sm text-white/55">
            Last updated {formatDate(page.updatedAt, currency.locale)}
          </p>
        </PageHero>
        <div className="container-x max-w-3xl py-14 md:py-20">
          <RichText data={page.content} className="prose-base md:prose-lg" />
        </div>
      </>
    )
  }

  return { generateMetadata, Page }
}
