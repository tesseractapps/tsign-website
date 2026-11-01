import type { Metadata } from 'next'

import { faqItems, RenderBlocks } from '@/components/blocks/RenderBlocks'
import { JsonLd } from '@/components/JsonLd'
import { getHomePage, currencyFromParams } from '@/lib/payload'
import { faqJsonLd, organizationJsonLd, pageMetadata, productJsonLd } from '@/lib/seo'

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ currency: string }>
}): Promise<Metadata> {
  const [home, currency] = await Promise.all([getHomePage(), currencyFromParams(params)])
  return pageMetadata({ path: '/', currency, meta: home.meta, absoluteTitle: true })
}

export default async function HomePage({ params }: { params: Promise<{ currency: string }> }) {
  const [home, currency, organization] = await Promise.all([
    getHomePage(),
    currencyFromParams(params),
    organizationJsonLd(),
  ])

  return (
    <>
      <JsonLd data={organization} />
      <JsonLd data={await productJsonLd(currency)} />
      <JsonLd data={faqJsonLd(faqItems(home.layout))} />
      <RenderBlocks blocks={home.layout} currency={currency} />
    </>
  )
}
