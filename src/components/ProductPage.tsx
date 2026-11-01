import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { faqItems, RenderBlocks } from '@/components/blocks/RenderBlocks'
import { JsonLd } from '@/components/JsonLd'
import { getProductPage, currencyFromParams } from '@/lib/payload'
import { faqJsonLd, pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ currency: string }> }

/** A product page from the Product Pages collection, served at `/{slug}`. */
export function productPage(slug: string) {
  async function generateMetadata({ params }: Props): Promise<Metadata> {
    const [page, currency] = await Promise.all([getProductPage(slug), currencyFromParams(params)])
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
    const [page, currency] = await Promise.all([getProductPage(slug), currencyFromParams(params)])
    if (!page) notFound()

    return (
      <>
        <JsonLd data={faqJsonLd(faqItems(page.layout))} />
        <RenderBlocks blocks={page.layout} currency={currency} currentSlug={slug} />
      </>
    )
  }

  return { generateMetadata, Page }
}
